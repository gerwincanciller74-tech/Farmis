export const formatCurrency = (amount: number | string | null | undefined): string => {
  const num = Number(amount || 0);
  return new Intl.NumberFormat('en-PH', {
    style: 'currency',
    currency: 'PHP',
    minimumFractionDigits: 2,
  }).format(num);
};

export const formatDate = (dateString: string | null | undefined): string => {
  if (!dateString) return '—';
  try {
    const date = new Date(dateString);
    if (isNaN(date.getTime())) return dateString;
    return new Intl.DateTimeFormat('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    }).format(date);
  } catch {
    return dateString;
  }
};

export const getStatusColor = (status: string = ''): string => {
  const s = status.toLowerCase();
  switch (s) {
    case 'active':
    case 'growing':
    case 'healthy':
    case 'completed':
    case 'delivered':
      return 'bg-emerald-100 text-emerald-800 border-emerald-200';
    case 'pregnant':
      return 'bg-violet-100 text-violet-800 border-violet-200';
    case 'harvested':
      return 'bg-blue-100 text-blue-800 border-blue-200';
    case 'vegetative':
    case 'flowering':
      return 'bg-teal-100 text-teal-800 border-teal-200';
    case 'scheduled':
    case 'in progress':
    case 'monitoring':
      return 'bg-amber-100 text-amber-800 border-amber-200';
    case 'under treatment':
    case 'sick':
    case 'failed':
    case 'aborted / lost':
      return 'bg-rose-100 text-rose-800 border-rose-200';
    default:
      return 'bg-slate-100 text-slate-800 border-slate-200';
  }
};
