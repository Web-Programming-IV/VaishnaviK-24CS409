const STATUS_STYLES = {
  'Booking Requested': 'status-badge status-requested',
  'Booking Accepted': 'status-badge status-accepted',
  'Rental Active': 'status-badge status-active',
  'Return Pending': 'status-badge status-return',
  Completed: 'status-badge status-completed',
  Rejected: 'status-badge status-rejected',
  Cancelled: 'status-badge status-cancelled',
}

function StatusBadge({ status }) {
  return <span className={STATUS_STYLES[status] || 'status-badge'}>{status}</span>
}

export default StatusBadge
