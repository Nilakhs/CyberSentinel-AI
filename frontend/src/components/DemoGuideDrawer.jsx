import React, { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  CheckCircle2,
  Compass,
  RotateCcw,
  ShieldCheck,
  X,
} from 'lucide-react';

const DEMO_STEPS = [
  {
    id: 1,
    title: 'Start live or simulated monitoring',
    detail: 'Open Live Monitoring and verify WebSocket status + source label (Simulated vs Mint VM).',
    route: '/',
    pageName: 'Live Monitoring',
  },
  {
    id: 2,
    title: 'Generate or replay network traffic',
    detail: 'Run Lab Attack (enp0s8) or Real Benign (enp0s3) replay at your chosen speed.',
    route: '/',
    pageName: 'Live Monitoring',
  },
  {
    id: 3,
    title: 'Observe streaming alerts & terminal',
    detail: 'Watch live WS alert rows, detect_core.alert_text terminal lines, and per-attacker incidents.',
    route: '/',
    pageName: 'Live Monitoring',
  },
  {
    id: 4,
    title: 'Compare ML-Only vs Hybrid detection',
    detail: 'In Simulation, run Round 10 in ml_only (detect_core.replay) then hybrid to show SYN flood recovery.',
    route: '/simulation',
    pageName: 'Simulation',
  },
  {
    id: 5,
    title: 'Review verified dataset & model analytics',
    detail: 'Inspect 37,388 flows, 0.948 Macro-F1, 0.97 real specificity, quarantined 1.0 trap, and 8 limits.',
    route: '/analytics',
    pageName: 'Dataset & Model',
  },
  {
    id: 6,
    title: 'Investigate a suspicious incident',
    detail: 'Click Investigate on an alert or enter 10.10.10.1 (or 192.0.2.99 for insufficient-data guardrail).',
    route: '/triage',
    pageName: 'Agentic AI',
  },
  {
    id: 7,
    title: 'Audit AI tool execution trace',
    detail: 'Verify get_incident, query_flows, and explain_flow outputs + severity validation.',
    route: '/triage',
    pageName: 'Agentic AI',
  },
  {
    id: 8,
    title: 'Approve or reject proposed action (HITL)',
    detail: 'Confirm mock-only iptables command is never auto-executed (executed: false in audit log).',
    route: '/triage',
    pageName: 'Agentic AI',
  },
];

export default function DemoGuideDrawer({ open, onClose }) {
  const navigate = useNavigate();
  const location = useLocation();
  const [completedSteps, setCompletedSteps] = useState(() => new Set());

  if (!open) return null;

  const toggleStep = (id) => {
    setCompletedSteps((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const completedCount = completedSteps.size;

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/50 backdrop-blur-[2px]"
      onClick={onClose}
    >
      <aside
        aria-label="Presentation Demo Walkthrough"
        onClick={(e) => e.stopPropagation()}
        className="flex h-full w-full max-w-md flex-col border-l border-slate-800 bg-[#080d19] shadow-2xl"
      >
        <div className="flex items-start justify-between gap-3 border-b border-slate-800 px-5 py-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-sky-500/35 bg-sky-500/10 text-sky-300">
              <Compass className="h-4.5 w-4.5" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-slate-100">
                Presentation Demo Sequence
              </h2>
              <p className="text-[11px] text-slate-400">
                Interactive evaluator checklist ({completedCount}/{DEMO_STEPS.length} reviewed)
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close demo guide"
            className="rounded-lg border border-slate-800 bg-slate-900 p-1.5 text-slate-400 transition-colors hover:border-slate-700 hover:text-slate-100"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Progress strip */}
        <div className="border-b border-slate-800/80 bg-[#0b111e] px-5 py-2.5">
          <div className="mb-1 flex items-center justify-between text-[11px] text-slate-400">
            <span>Walkthrough progress</span>
            <span className="font-mono tabular-nums text-sky-300">
              {Math.round((completedCount / DEMO_STEPS.length) * 100)}%
            </span>
          </div>
          <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-800">
            <div
              className="h-full rounded-full bg-sky-400 transition-all duration-300"
              style={{ width: `${(completedCount / DEMO_STEPS.length) * 100}%` }}
            />
          </div>
        </div>

        <div className="flex-1 space-y-2.5 overflow-y-auto px-5 py-4">
          {DEMO_STEPS.map((step) => {
            const done = completedSteps.has(step.id);
            const isCurrentRoute = location.pathname === step.route;

            return (
              <div
                key={step.id}
                className={`rounded-xl border p-3.5 transition-colors ${
                  done
                    ? 'border-emerald-500/35 bg-emerald-500/5'
                    : isCurrentRoute
                      ? 'border-sky-500/35 bg-[#0f172a]'
                      : 'border-slate-800 bg-[#0b111e]'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => toggleStep(step.id)}
                    className="flex flex-1 items-start gap-2.5 text-left"
                  >
                    <span
                      className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md border font-mono text-[10px] font-bold transition-colors ${
                        done
                          ? 'border-emerald-500/50 bg-emerald-500/20 text-emerald-300'
                          : 'border-slate-700 bg-slate-800/80 text-slate-300'
                      }`}
                    >
                      {done ? <CheckCircle2 className="h-3.5 w-3.5" /> : step.id}
                    </span>
                    <div className="min-w-0">
                      <p
                        className={`text-xs font-semibold ${
                          done ? 'text-emerald-200 line-through decoration-emerald-500/40' : 'text-slate-100'
                        }`}
                      >
                        {step.title}
                      </p>
                      <p className="mt-1 text-[11px] leading-relaxed text-slate-400">
                        {step.detail}
                      </p>
                    </div>
                  </button>

                  {!isCurrentRoute && (
                    <button
                      type="button"
                      onClick={() => {
                        navigate(step.route);
                        onClose();
                      }}
                      className="inline-flex shrink-0 items-center gap-1 rounded-md border border-slate-700 bg-slate-800/80 px-2 py-1 text-[10px] font-medium text-sky-300 transition-colors hover:border-sky-500/40 hover:bg-sky-500/10"
                    >
                      <span>{step.pageName}</span>
                      <ArrowRight className="h-3 w-3" />
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        <div className="flex items-center justify-between gap-2 border-t border-slate-800 bg-[#0b111e] px-5 py-3 text-[11px] text-slate-400">
          <span className="inline-flex items-center gap-1.5">
            <ShieldCheck className="h-3.5 w-3.5 text-emerald-400" />
            <span>Manual guidance only — zero auto-execution</span>
          </span>
          <button
            type="button"
            onClick={() => setCompletedSteps(new Set())}
            className="inline-flex items-center gap-1 rounded border border-slate-700 px-2 py-1 text-[11px] text-slate-300 hover:border-slate-600 hover:text-white"
          >
            <RotateCcw className="h-3 w-3" />
            <span>Reset</span>
          </button>
        </div>
      </aside>
    </div>
  );
}
