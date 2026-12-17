import React, { useEffect, useState } from 'react';
import { NavLink } from 'react-router-dom';
import {
  Activity,
  BarChart3,
  Bot,
  Compass,
  Menu,
  PlayCircle,
  Radio,
  Shield,
  X,
} from 'lucide-react';
import { getHealth } from '../lib/api.js';
import StatusBadge from './StatusBadge.jsx';

const NAV_ITEMS = [
  { to: '/', label: 'Live Monitoring', icon: Activity, end: true },
  { to: '/simulation', label: 'Simulation', icon: PlayCircle },
  { to: '/analytics', label: 'Dataset & Model', icon: BarChart3 },
  { to: '/triage', label: 'Agentic AI', icon: Bot },
];

export default function Navbar({ wsState, onOpenDemoGuide }) {
  const [health, setHealth] = useState(null);
  const [apiReachable, setApiReachable] = useState(true);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    let active = true;

    const fetchHealth = async () => {
      try {
        const data = await getHealth();
        if (active) {
          setHealth(data);
          setApiReachable(true);
        }
      } catch {
        if (active) {
          setApiReachable(false);
        }
      }
    };

    fetchHealth();
    const timer = setInterval(fetchHealth, 12000);
    return () => {
      active = false;
      clearInterval(timer);
    };
  }, []);

  const activeSourceLabel = (() => {
    if (!apiReachable) return 'API Offline';
    if (health?.active_live_source === 'live_vm') return 'Source: Live VM Stream';
    if (health?.active_live_source === 'simulated_live') return 'Source: Simulated Replay';
    if (health?.active_simulation_state === 'running') return 'Source: Batch Simulation';
    return 'Source: Standby';
  })();

  const activeSourceStatus = (() => {
    if (!apiReachable) return 'error';
    if (health?.active_live_source === 'live_vm') return 'running';
    if (health?.active_live_source === 'simulated_live') return 'paused';
    if (health?.active_simulation_state === 'running') return 'running';
    return 'idle';
  })();

  const effectiveWsStatus = wsState || (apiReachable ? 'connected' : 'disconnected');

  return (
    <header className="sticky top-0 z-40 border-b border-slate-800/90 bg-[#060a12]/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-[1440px] items-center justify-between gap-3 px-4 py-2.5 sm:px-6">
        {/* Brand */}
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-sky-500/30 bg-sky-500/10 text-sky-400 shadow-inner">
            <Shield className="h-5 w-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-sm font-bold tracking-tight text-slate-100">
                CyberSentinel AI
              </span>
              <span className="rounded border border-slate-700/90 bg-slate-800/80 px-1.5 py-0.5 font-mono text-[10px] font-medium text-sky-300">
                {health?.model_version || 'v5'} Hybrid
              </span>
            </div>
            <p className="text-[11px] text-slate-400">Network Intrusion Detection SOC</p>
          </div>
        </div>

        {/* Desktop Navigation */}
        <nav className="hidden items-center gap-1 md:flex" aria-label="Primary">
          {NAV_ITEMS.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) =>
                `relative inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg px-3 py-1.5 text-xs font-medium transition-all ${
                  isActive
                    ? 'border border-sky-500/35 bg-sky-500/10 text-sky-200 shadow-sm'
                    : 'border border-transparent text-slate-400 hover:bg-slate-800/60 hover:text-slate-200'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  <Icon className={`h-3.5 w-3.5 ${isActive ? 'text-sky-400' : ''}`} />
                  <span>{label}</span>
                  {isActive && (
                    <span className="absolute -bottom-[11px] left-3 right-3 h-[2px] rounded-full bg-sky-400" />
                  )}
                </>
              )}
            </NavLink>
          ))}
        </nav>

        {/* Right Telemetry + Demo Guide + Mobile Toggle */}
        <div className="flex items-center gap-2">
          <div className="hidden items-center gap-1.5 rounded-md border border-slate-800 bg-[#0b111e] px-2.5 py-1 text-[11px] text-slate-300 xl:inline-flex">
            <Radio className="h-3 w-3 text-sky-400" />
            <span>{health ? `${health.features_count} features` : 'SOC Bridge'}</span>
          </div>
          <div className="hidden sm:flex sm:items-center sm:gap-2">
            <StatusBadge status={activeSourceStatus} label={activeSourceLabel} size="xs" />
            <StatusBadge
              status={effectiveWsStatus}
              label={`WS: ${effectiveWsStatus}`}
              size="xs"
            />
          </div>

          {onOpenDemoGuide && (
            <button
              type="button"
              onClick={onOpenDemoGuide}
              title="Open interactive presentation walkthrough"
              className="inline-flex items-center gap-1.5 rounded-lg border border-sky-500/35 bg-sky-500/10 px-2.5 py-1.5 text-[11px] font-medium text-sky-200 transition-colors hover:bg-sky-500/20"
            >
              <Compass className="h-3.5 w-3.5 text-sky-400" />
              <span className="hidden sm:inline">Demo Guide</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label="Toggle navigation menu"
            aria-expanded={mobileMenuOpen}
            className="inline-flex items-center justify-center rounded-lg border border-slate-800 bg-[#0b111e] p-1.5 text-slate-300 transition-colors hover:border-slate-700 hover:text-white md:hidden"
          >
            {mobileMenuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <div className="border-t border-slate-800/80 bg-[#080d18] px-4 py-3 md:hidden">
          <nav className="grid grid-cols-2 gap-1.5" aria-label="Mobile Primary">
            {NAV_ITEMS.map(({ to, label, icon: Icon, end }) => (
              <NavLink
                key={to}
                to={to}
                end={end}
                onClick={() => setMobileMenuOpen(false)}
                className={({ isActive }) =>
                  `inline-flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium transition-colors ${
                    isActive
                      ? 'border border-sky-500/35 bg-sky-500/10 text-sky-200'
                      : 'border border-slate-800/80 bg-[#0d1322] text-slate-300 hover:text-white'
                  }`
                }
              >
                <Icon className="h-3.5 w-3.5 shrink-0" />
                <span className="truncate">{label}</span>
              </NavLink>
            ))}
          </nav>
          <div className="mt-2.5 flex flex-wrap items-center gap-2 border-t border-slate-800/80 pt-2.5">
            <StatusBadge status={activeSourceStatus} label={activeSourceLabel} size="xs" />
            <StatusBadge status={effectiveWsStatus} label={`WS: ${effectiveWsStatus}`} size="xs" />
          </div>
        </div>
      )}
    </header>
  );
}
