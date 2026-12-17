import React from 'react';

const TONE_MAP = {
  default: {
    border: 'border-slate-800/95 hover:border-slate-700',
    accent: 'from-slate-600/30',
    iconBg: 'bg-slate-800/90 text-slate-300 border-slate-700',
    valueText: 'text-slate-100',
  },
  normal: {
    border: 'border-emerald-500/25 hover:border-emerald-500/45',
    accent: 'from-emerald-500/40',
    iconBg: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30',
    valueText: 'text-emerald-300',
  },
  malicious: {
    border: 'border-red-500/30 hover:border-red-500/50',
    accent: 'from-red-500/50',
    iconBg: 'bg-red-500/10 text-red-400 border-red-500/30',
    valueText: 'text-red-300',
  },
  warning: {
    border: 'border-amber-500/30 hover:border-amber-500/50',
    accent: 'from-amber-500/45',
    iconBg: 'bg-amber-500/10 text-amber-400 border-amber-500/30',
    valueText: 'text-amber-300',
  },
  info: {
    border: 'border-sky-500/25 hover:border-sky-500/45',
    accent: 'from-sky-400/45',
    iconBg: 'bg-sky-500/10 text-sky-400 border-sky-500/30',
    valueText: 'text-sky-300',
  },
};

export default function StatCard({
  title,
  value,
  subtitle,
  icon: Icon,
  tone = 'default',
  badge,
  loading = false,
  className = '',
}) {
  const styles = TONE_MAP[tone] || TONE_MAP.default;

  return (
    <div
      className={`soc-panel relative overflow-hidden p-4 transition-all duration-200 hover:-translate-y-[1px] ${styles.border} ${className}`}
    >
      <div
        className={`pointer-events-none absolute inset-x-0 top-0 h-[1px] bg-gradient-to-r ${styles.accent} via-transparent to-transparent`}
      />

      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0 flex-1">
          <p className="text-[11px] font-medium uppercase tracking-wider text-slate-400">
            {title}
          </p>
          {loading ? (
            <div className="soc-skeleton mt-2 h-7 w-24 rounded-md" />
          ) : (
            <p className={`mt-1.5 font-mono text-2xl font-semibold tracking-tight tabular-nums ${styles.valueText}`}>
              {value}
            </p>
          )}
        </div>
        {Icon && (
          <div className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border ${styles.iconBg}`}>
            <Icon className="h-4 w-4" />
          </div>
        )}
      </div>

      {(subtitle || badge) && (
        <div className="mt-2.5 flex items-center justify-between gap-2">
          {loading ? (
            <div className="soc-skeleton h-3.5 w-32 rounded" />
          ) : subtitle ? (
            <p className="truncate text-xs text-slate-400" title={subtitle}>
              {subtitle}
            </p>
          ) : (
            <span />
          )}
          {badge}
        </div>
      )}
    </div>
  );
}
