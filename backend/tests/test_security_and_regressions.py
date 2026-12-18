"""Security, schema validation, and QA regression tests."""
from __future__ import annotations

from pathlib import Path

from fastapi.testclient import TestClient
from pydantic import ValidationError
import pytest

from app.core.schemas import AlertSchema, InvestigateRequest
from app.core.state import runtime_state
from app.main import app as real_app
from app.services.agent_service import DEFAULT_AUDIT_LOG_PATH, agent_service
from app.services.live_service import live_service
from app.services.simulation_service import simulation_service


@pytest.fixture()
def qa_client(tmp_path: Path, monkeypatch: pytest.MonkeyPatch):
    for var in (
        "CYBERSENTINEL_LLM_PROVIDER",
        "GEMINI_API_KEY",
        "GROQ_API_KEY",
        "ANTHROPIC_API_KEY",
        "OPENAI_API_KEY",
    ):
        monkeypatch.delenv(var, raising=False)

    audit_path = tmp_path / "qa_audit.jsonl"
    runtime_state.reset_all()
    agent_service.reset_state(audit_log_path=audit_path)

    with TestClient(real_app) as client:
        yield client

    runtime_state.reset_all()
    agent_service.reset_state(audit_log_path=DEFAULT_AUDIT_LOG_PATH)


def test_alert_schema_rejects_malformed_ips_ports_and_confidence():
    base = {
        "time": "14:03:21",
        "attacker_ip": "10.10.10.1",
        "victim_ip": "10.10.10.2",
        "dst_port": 22,
        "label": "scan",
        "confidence": 0.983,
        "predict_ms": 0.67,
        "delay_s": 1.2,
    }
    assert AlertSchema(**base).dst_port == 22

    # Invalid attacker_ip / victim_ip / injection attempt
    for bad_ip in ("not-an-ip", "10.10.10.1; rm -rf /", "", "999.999.1.1"):
        with pytest.raises(ValidationError):
            AlertSchema(**{**base, "attacker_ip": bad_ip})
        with pytest.raises(ValidationError):
            AlertSchema(**{**base, "victim_ip": bad_ip})

    # Invalid dst_port
    for bad_port in (-1, 65536, 99999):
        with pytest.raises(ValidationError):
            AlertSchema(**{**base, "dst_port": bad_port})

    # Invalid confidence / predict_ms / delay_s
    for bad_conf in (-0.01, 1.01, float("nan"), float("inf")):
        with pytest.raises(ValidationError):
            AlertSchema(**{**base, "confidence": bad_conf})

    with pytest.raises(ValidationError):
        AlertSchema(**{**base, "predict_ms": -0.5})
    with pytest.raises(ValidationError):
        AlertSchema(**{**base, "delay_s": -1.0})
    with pytest.raises(ValidationError):
        AlertSchema(**{**base, "time": "   "})


def test_investigate_request_rejects_malformed_ip_and_live_ingest_rejects_invalid_payload(qa_client):
    with pytest.raises(ValidationError):
        InvestigateRequest(attacker_ip="10.10.10.1; cat /etc/passwd")

    bad_inv = qa_client.post(
        "/api/agent/investigate",
        json={"attacker_ip": "not-an-ip"},
    )
    assert bad_inv.status_code == 422

    empty_inv = qa_client.post("/api/agent/investigate", json={})
    assert empty_inv.status_code == 422

    bad_ingest = qa_client.post(
        "/api/live/ingest",
        json={
            "interface": "enp0s8",
            "alerts": [
                {
                    "time": "14:03:21",
                    "attacker_ip": "invalid-ip",
                    "victim_ip": "10.10.10.2",
                    "dst_port": 22,
                    "label": "scan",
                    "confidence": 0.9,
                    "predict_ms": 0.5,
                    "delay_s": 0.1,
                }
            ],
        },
    )
    assert bad_ingest.status_code == 422


def test_live_vm_stop_ws_envelope_sets_running_false(qa_client):
    with qa_client.websocket_connect("/ws/alerts") as ws:
        _ = ws.receive_json()  # snapshot
        ingest_resp = qa_client.post(
            "/api/live/ingest",
            json={
                "interface": "enp0s8",
                "total_flows_seen": 5,
                "alerts": [
                    {
                        "time": "14:03:21",
                        "attacker_ip": "10.10.10.1",
                        "victim_ip": "10.10.10.2",
                        "dst_port": 22,
                        "label": "scan",
                        "confidence": 0.983,
                        "predict_ms": 0.67,
                        "delay_s": 1.2,
                    }
                ],
            },
        )
        assert ingest_resp.status_code == 200
        alert_msg = ws.receive_json()
        assert alert_msg["type"] == "alert"

        stop_resp = qa_client.post("/api/live/stop")
        assert stop_resp.status_code == 200
        assert stop_resp.json()["running"] is False

        stop_msg = ws.receive_json()
        assert stop_msg["type"] == "status"
        assert stop_msg["meta"]["stopped"] is True
        assert stop_msg["meta"]["running"] is False


def test_simulation_alerts_endpoint_and_duplicate_decision_409(qa_client):
    # Simulation alerts endpoint initially empty
    empty_sim = qa_client.get("/api/simulation/alerts")
    assert empty_sim.status_code == 200
    assert empty_sim.json()["total"] == 0

    # Run short simulation and verify /api/simulation/alerts returns persisted alerts
    start = qa_client.post(
        "/api/simulation/start",
        json={
            "dataset_id": "all_flows_v4.csv",
            "split_filter": "test_unseen",
            "round_filter": 12,
            "mode": "hybrid",
            "speed": 0.0,
            "max_flows": 100,
        },
    )
    assert start.status_code == 200
    import time

    for _ in range(100):
        if qa_client.get("/api/simulation/status").json()["state"] == "completed":
            break
        time.sleep(0.05)

    sim_alerts = qa_client.get("/api/simulation/alerts?limit=50")
    assert sim_alerts.status_code == 200
    assert sim_alerts.json()["total"] > 0
    assert len(sim_alerts.json()["alerts"]) > 0

    # Duplicate decision on same investigation_id -> 409 Conflict
    inv = qa_client.post(
        "/api/agent/investigate",
        json={"attacker_ip": "10.10.10.1"},
    ).json()
    first = qa_client.post(
        "/api/agent/decision",
        json={
            "investigation_id": inv["investigation_id"],
            "decision": "approve",
            "analyst": "qa-engineer",
        },
    )
    assert first.status_code == 200

    second = qa_client.post(
        "/api/agent/decision",
        json={
            "investigation_id": inv["investigation_id"],
            "decision": "dismiss",
            "analyst": "qa-engineer",
        },
    )
    assert second.status_code == 409


def test_analytics_path_traversal_and_invalid_ws_ping(qa_client):
    for bad in ("..%2F..%2Fbackend%2Fapp%2Fmain.py", "best_meta.json", "model_comparison.csv", "nonexistent.png"):
        r = qa_client.get(f"/api/analytics/assets/{bad}")
        assert r.status_code == 404

    with qa_client.websocket_connect("/ws/alerts") as ws:
        snap = ws.receive_json()
        assert snap["type"] == "snapshot"
        ws.send_text("ping")
        hb = ws.receive_json()
        assert hb["type"] == "heartbeat"
        # Non-ping text does not crash WS loop
        ws.send_text("unexpected-frame")
        ws.send_text("ping")
        hb2 = ws.receive_json()
        assert hb2["type"] == "heartbeat"


def test_bug02_live_pace_scales_with_speed_and_empty_filter_completes(qa_client):
    from app.services.live_service import LiveStreamService
    from app.core.state import runtime_state

    assert LiveStreamService._compute_pace_seconds(None, None, False, speed=1.0, flows_per_sec=10.0) == pytest.approx(0.1)
    assert LiveStreamService._compute_pace_seconds(None, None, False, speed=10.0, flows_per_sec=10.0) == pytest.approx(0.01)
    assert LiveStreamService._compute_pace_seconds(None, None, False, speed=0.0, flows_per_sec=10.0) == 0.0

    runtime_state.start_simulated_live_session("lab_attack", "enp0s8", "hybrid", "all_flows_v4.csv", 0)
    done = runtime_state.stop_live_session(final_state="completed")
    assert done["progress"]["percent"] == 100.0


def test_bug03_benign_ip_no_block_rule_and_no_hardcoded_port_22(qa_client):
    from app.services.agent_tools import query_flows
    from app.core.state import runtime_state

    # Dataset benign client 10.10.10.3 should never get a DROP block rule
    q = query_flows(src_ip="10.10.10.3", limit=5)
    assert q["matched"] == 0
    assert q["normal_flows_observed"] > 0

    inv = qa_client.post("/api/agent/investigate", json={"attacker_ip": "10.10.10.3"}).json()
    assert inv["label"] == "normal"
    assert inv["severity"] == "low"
    assert "NO BLOCK RULE RECOMMENDED" in inv["mock_block_rule"]
    assert "iptables -A INPUT" not in inv["mock_block_rule"]

    # Manual IP investigation for bruteforce on port 8080 must cite port 8080, not port 22
    runtime_state.reset_all()
    runtime_state.record_sim_alert(
        alert={
            "time": "12:00:00",
            "attacker_ip": "10.10.10.77",
            "victim_ip": "10.10.10.2",
            "dst_port": 8080,
            "label": "bruteforce",
            "confidence": 0.96,
            "predict_ms": 0.45,
            "delay_s": 0.0,
        },
        flow_id="sim-bf-8080",
        mode="hybrid",
    )
    inv_bf = qa_client.post("/api/agent/investigate", json={"attacker_ip": "10.10.10.77"}).json()
    assert "port 8080" in inv_bf["recommended_action"]
    assert "port 22" not in inv_bf["recommended_action"]


def test_bug04_live_sim_snapshot_and_triage_isolation(qa_client):
    from app.core.state import runtime_state
    from app.services.agent_tools import get_incident

    # Simulate an earlier live session followed by a simulation session on same IP
    runtime_state.reset_all()
    runtime_state.start_simulated_live_session("lab_attack", "enp0s8", "hybrid", "all_flows_v4.csv", 1)
    runtime_state.record_live_flow_step(
        is_alert=True,
        predict_ms=0.5,
        processed_flows=1,
        total_flows=1,
        alert={
            "time": "10:00:00",
            "attacker_ip": "10.10.10.1",
            "victim_ip": "10.10.10.2",
            "dst_port": 22,
            "label": "bruteforce",
            "confidence": 0.9,
            "predict_ms": 0.5,
            "delay_s": 0.0,
        },
        flow_id="simlive-000001",
    )
    runtime_state.stop_live_session("completed")

    # Now start simulation
    runtime_state.sim_state = "running"
    runtime_state.last_active_stream = "simulation"
    runtime_state.record_sim_alert(
        alert={
            "time": "10:01:00",
            "attacker_ip": "10.10.10.1",
            "victim_ip": "10.10.10.2",
            "dst_port": 80,
            "label": "scan",
            "confidence": 0.95,
            "predict_ms": 0.6,
            "delay_s": 0.0,
        },
        flow_id="sim-000001",
        mode="hybrid",
    )

    snap = runtime_state.get_ws_snapshot_dict()
    assert snap["source"] == "simulation"

    agent_alerts = qa_client.get("/api/agent/alerts").json()["alerts"]
    assert agent_alerts[0]["flow_id"] == "sim-000001"

    sim_inc = get_incident("10.10.10.1", source="simulation")
    assert sim_inc["attacks"] == "scan"
    assert sim_inc["flows"] == 1

    # Starting a new simulation session must purge stale flow contexts from prior simulation
    runtime_state.purge_flow_contexts({"simulation"})
    assert runtime_state.get_flow_context("sim-000001") is None
    assert runtime_state.get_flow_context("simlive-000001") is not None


def test_bug07_bug08_ml_only_explanation_and_health_provider_consistency(qa_client, monkeypatch):
    from unittest.mock import AsyncMock, patch
    from app.core.state import runtime_state
    from app.core.v2_bridge import get_model_bundle

    for var in ("CYBERSENTINEL_LLM_PROVIDER", "GEMINI_API_KEY", "GROQ_API_KEY", "ANTHROPIC_API_KEY", "OPENAI_API_KEY"):
        monkeypatch.delenv(var, raising=False)

    health = qa_client.get("/api/health").json()
    agent_status = qa_client.get("/api/agent/status").json()
    assert health["llm_provider"] == agent_status["provider"] == "deterministic_fallback"

    # Flow from ml_only simulation even with high window counts must not claim rule_fired=True
    _, feat_order, _ = get_model_bundle()
    feats = {f: 0.0 for f in feat_order}
    feats["win_dst_ports_10s"] = 60.0
    feats["win_half_open_10s"] = 250.0
    runtime_state.reset_all()
    runtime_state.record_sim_alert(
        alert={
            "time": "11:00:00",
            "attacker_ip": "10.10.10.1",
            "victim_ip": "10.10.10.2",
            "dst_port": 80,
            "label": "scan",
            "confidence": 0.91,
            "predict_ms": 0.5,
            "delay_s": 0.0,
        },
        flow_id="sim-mlonly-1",
        flow_features=feats,
        rule_fired=False,
        ml_label="scan",
        mode="ml_only",
    )

    monkeypatch.setenv("OPENAI_API_KEY", "sk-test-fake")
    monkeypatch.setenv("CYBERSENTINEL_LLM_PROVIDER", "openai")
    with patch("app.services.agent_service.httpx.AsyncClient.post", new=AsyncMock(side_effect=RuntimeError("boom"))):
        inv = qa_client.post(
            "/api/agent/investigate",
            json={"flow_id": "sim-mlonly-1", "attacker_ip": "10.10.10.1"},
        ).json()

    assert inv["provider_used"] == "deterministic_fallback"
    assert inv["fallback_reason"] is not None
    explain_out = next(t["output"] for t in inv["tool_trace"] if t["tool"] == "explain_flow")
    assert explain_out["rule_fired"] is False
    assert explain_out["rule_label"] == "not_applied_ml_only"


def test_bug09_vm_forwarder_preserves_pending_on_failure():
    import vm_alert_forwarder
    from unittest.mock import patch

    pending = [
        {
            "time": "14:00:00",
            "attacker_ip": "10.10.10.1",
            "victim_ip": "10.10.10.2",
            "dst_port": 22,
            "label": "scan",
            "confidence": 0.99,
            "predict_ms": 0.5,
            "delay_s": 0.0,
        }
    ]
    with patch.object(vm_alert_forwarder, "_flush_batch", return_value=False):
        ok = vm_alert_forwarder._try_flush_pending(pending, "http://127.0.0.1:8000", "enp0s8")
        assert ok is False
        assert len(pending) == 1

    with patch.object(vm_alert_forwarder, "_flush_batch", return_value=True):
        ok = vm_alert_forwarder._try_flush_pending(pending, "http://127.0.0.1:8000", "enp0s8")
        assert ok is True
        assert len(pending) == 0
