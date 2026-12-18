import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowUpRight, LayoutGrid, ShieldAlert, Table as TableIcon } from 'lucide-react';
import { AttackBadge } from './StatusBadge.jsx';

export default function IncidentTable({
  incidents = [],
  title = 'Active Incidents (Per-Attacker Summary)',
  emptyMessage = 'No active attacker incidents aggregated yet.',
  defaultView = 'cards',
}) {
  const navigate = useNavigate();
  const [viewMode, setViewMode] = useState(defaultView);

  const goToTriage = (attackerIp) => {
    navigate(`/triage?attacker_ip=${encodeURIComponent(attackerIp)}`, {
      state: { attacker_ip: attackerIp },
    });
  };

  return (
    <div className="soc-panel flex flex-col overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800/90 px-4 py-3">
        <div className="flex items-center gap-2">
          <ShieldAlert className="h-4 w-4 text-amber-400" />
          <h3 className="text-sm font-semibold text-slate-100">{title}</h3>
          <span className="rounded-md border border-slate-700 bg-slate-800/80 px-2 py-0.5 font-mono text-[11px] tabular-nums text-slate-300">
            {incidents.length} hosts
          </span>
        </div>

        <div className="inline-flex rounded-lg border border-slate-800 bg-[#0b111e] p-0.5">
          <button
            type="button"
            onClick={() => setViewMode('cards')}
            className={`inline-flex items-center gap-1 rounded-md px-2 py-1 text-[11px] font-medium transition-colors ${
              viewMode === 'cards'
                ? 'bg-slate-800 text-sky-300'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <LayoutGrid className="h-3 w-3" />
            <span>Cards</span>
          </button>
          <button
            type="button"
            onClick={() => setViewMode('table')}
            className={`inline-flex items-center gap-1 rounded-md px-2 py-1 text-[11px] font-medium transition-colors ${
              viewMode === 'table'
                ? 'bg-slate-800 text-sky-300'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <TableIcon className="h-3 w-3" />
            <span>Table</span>
          </button>
        </div>
      </div>

      {incidents.length === 0 ? (
        <div className="flex h-36 flex-col items-center justify-center gap-1.5 px-4 text-center">
          <ShieldAlert className="h-5 w-5 text-slate-600" />
          <p className="text-xs text-slate-500">{emptyMessage}</p>
        </div>
      ) : viewMode === 'cards' ? (
        <div className="grid max-h-[380px] grid-cols-1 gap-3 overflow-auto p-4 md:grid-cols-2 xl:grid-cols-3">
          {incidents.map((inc) => {
            const attackList = String(inc.attacks || '')
              .split(',')
              .map((s) => s.trim())
              .filter(Boolean);
            const hasFlood = attackList.some((a) => a === 'synflood' || a === 'udpflood');

            return (
              <div
                key={inc.attacker_ip}
                className={`soc-subpanel flex flex-col justify-between p-3.5 transition-colors hover:border-slate-700 ${
                  hasFlood ? 'border-red-500/30' : 'border-slate-800'
                }`}
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <span className="text-[10px] font-medium uppercase tracking-wider text-slate-400">
                        Source Host
                      </span>
                      <p className="font-mono text-sm font-bold text-slate-100">
                        {inc.attacker_ip}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => goToTriage(inc.attacker_ip)}
                      className="inline-flex items-center gap-1 rounded-md border border-sky-500/35 bg-sky-500/10 px-2.5 py-1 text-[11px] font-medium text-sky-300 transition-colors hover:bg-sky-500/20"
                    >
                      <span>Triage</span>
                      <ArrowUpRight className="h-3 w-3" />
                    </button>
                  </div>

                  <div className="mt-2.5 flex flex-wrap gap-1">
                    {attackList.map((atk) => (
                      <AttackBadge key={atk} label={atk} size="xs" showDot={false} />
                    ))}
                  </div>
                </div>

                <div className="mt-3 grid grid-cols-3 gap-2 border-t border-slate-800/80 pt-2.5 text-center font-mono">
                  <div>
                    <span className="block text-[10px] text-slate-500">Flows</span>
                    <span className="text-xs font-semibold tabular-nums text-slate-100">
                      {inc.flows}
                    </span>
                  </div>
                  <div>
                    <span className="block text-[10px] text-slate-500">Ports</span>
                    <span className="text-xs font-semibold tabular-nums text-amber-300">
                      {inc.distinct_ports}
                    </span>
                  </div>
                  <div>
                    <span className="block text-[10px] text-slate-500">Victims</span>
                    <span className="text-xs font-semibold tabular-nums text-slate-200">
                      {inc.victims}
                    </span>
                  </div>
                </div>

                <div className="mt-2 flex items-center justify-between font-mono text-[10px] tabular-nums text-slate-500">
                  <span>First: {inc.first_seen}</span>
                  <span>Last: {inc.last_seen}</span>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="max-h-[340px] overflow-auto">
          <table className="w-full border-collapse text-left text-xs">
            <thead className="sticky top-0 z-10 border-b border-slate-800 bg-[#101829] text-[11px] uppercase tracking-wider text-slate-400">
              <tr>
                <th className="px-3.5 py-2.5 font-medium">Attacker IP</th>
                <th className="px-3.5 py-2.5 font-medium">First Seen</th>
                <th className="px-3.5 py-2.5 font-medium">Last Seen</th>
                <th className="px-3.5 py-2.5 font-medium">Attack Types</th>
                <th className="px-3.5 py-2.5 text-right font-medium">Flows</th>
                <th className="px-3.5 py-2.5 text-right font-medium">Distinct Ports</th>
                <th className="px-3.5 py-2.5 text-right font-medium">Victims</th>
                <th className="px-3.5 py-2.5 text-right font-medium">Triage</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/70">
              {incidents.map((inc) => {
                const attackList = String(inc.attacks || '')
                  .split(',')
                  .map((s) => s.trim())
                  .filter(Boolean);

                return (
                  <tr
                    key={inc.attacker_ip}
                    className="transition-colors hover:bg-slate-800/40"
                  >
                    <td className="whitespace-nowrap px-3.5 py-2.5 font-mono font-semibold text-slate-100">
                      {inc.attacker_ip}
                    </td>
                    <td className="whitespace-nowrap px-3.5 py-2.5 font-mono tabular-nums text-slate-400">
                      {inc.first_seen}
                    </td>
                    <td className="whitespace-nowrap px-3.5 py-2.5 font-mono tabular-nums text-slate-300">
                      {inc.last_seen}
                    </td>
                    <td className="px-3.5 py-2.5">
                      <div className="flex flex-wrap gap-1">
                        {attackList.map((atk) => (
                          <AttackBadge key={atk} label={atk} size="xs" showDot={false} />
                        ))}
                      </div>
                    </td>
                    <td className="whitespace-nowrap px-3.5 py-2.5 text-right font-mono tabular-nums text-slate-200">
                      {inc.flows}
                    </td>
                    <td className="whitespace-nowrap px-3.5 py-2.5 text-right font-mono tabular-nums text-slate-200">
                      {inc.distinct_ports}
                    </td>
                    <td className="whitespace-nowrap px-3.5 py-2.5 text-right font-mono tabular-nums text-slate-200">
                      {inc.victims}
                    </td>
                    <td className="whitespace-nowrap px-3.5 py-2.5 text-right">
                      <button
                        type="button"
                        onClick={() => goToTriage(inc.attacker_ip)}
                        className="inline-flex items-center gap-1 rounded-md border border-slate-700 bg-slate-800/80 px-2 py-1 text-[11px] font-medium text-slate-200 transition-colors hover:border-sky-500/40 hover:text-sky-300"
                      >
                        <span>Triage</span>
                        <ArrowUpRight className="h-3 w-3" />
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
