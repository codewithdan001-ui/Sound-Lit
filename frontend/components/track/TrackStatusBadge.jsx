/**
 * TrackStatusBadge Component
 *
 * Shows a colored badge for a track's moderation status.
 * Used in the artist dashboard and admin panel.
 *
 * Props:
 *   status — 'pending' | 'approved' | 'rejected'
 */

export default function TrackStatusBadge({ status }) {
  const styles = {
    pending:  'bg-warning/20 text-warning border-warning/30',
    approved: 'bg-success/20 text-success border-success/30',
    rejected: 'bg-error/20 text-error border-error/30'
  };

  const labels = {
    pending:  '⏳ Pending',
    approved: '✅ Approved',
    rejected: '❌ Rejected'
  };

  return (
    <span className={`
      text-xs font-medium px-2.5 py-1 rounded-full border
      ${styles[status] || styles.pending}
    `}>
      {labels[status] || status}
    </span>
  );
}
