const MAP = {
  pending: 'badge-orange',
  confirmed: 'badge-blue',
  completed: 'badge-green',
  cancelled: 'badge-grey',
  approved: 'badge-green',
  rejected: 'badge-red',
  available: 'badge-green',
  adopted: 'badge-blue',
  processing: 'badge-blue',
  shipped: 'badge-blue',
  delivered: 'badge-green',
  read: 'badge-grey',
  new: 'badge-orange',
};

export default function StatusBadge({ status }) {
  const key = String(status || '').toLowerCase();
  return (
    <span className={MAP[key] || 'badge-grey'}>
      {key ? key.charAt(0).toUpperCase() + key.slice(1) : '—'}
    </span>
  );
}
