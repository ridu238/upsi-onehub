import React from 'react';
import { Clock, CheckCircle2, XCircle, Ban } from 'lucide-react';

const STATUS_STYLES = {
  Pending: {
    classes: 'bg-amber-50 text-amber-800 border-amber-200 ring-amber-500/20',
    icon: Clock,
    label: 'Pending',
  },
  Approved: {
    classes: 'bg-emerald-50 text-emerald-800 border-emerald-200 ring-emerald-500/20',
    icon: CheckCircle2,
    label: 'Approved',
  },
  Rejected: {
    classes: 'bg-rose-50 text-rose-800 border-rose-200 ring-rose-500/20',
    icon: XCircle,
    label: 'Rejected',
  },
  Cancelled: {
    classes: 'bg-slate-100 text-slate-600 border-slate-200 ring-slate-400/20',
    icon: Ban,
    label: 'Cancelled',
  },
};

export default function StatusBadge({ status, showApprovalSuffix = false, size = 'sm' }) {
  const config = STATUS_STYLES[status] || STATUS_STYLES.Pending;
  const Icon = config.icon;
  const displayLabel =
    status === 'Pending' && showApprovalSuffix ? 'Pending Approval' : config.label;

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border font-semibold ${
        size === 'md' ? 'px-3 py-1 text-xs' : 'px-2.5 py-0.5 text-xs'
      } ${config.classes}`}
    >
      <Icon className="h-3.5 w-3.5 shrink-0" />
      <span>{displayLabel}</span>
    </span>
  );
}
