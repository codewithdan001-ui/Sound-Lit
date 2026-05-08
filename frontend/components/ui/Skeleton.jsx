export default function Skeleton({ width = '100%', height = '20px', rounded = 'md', className = '' }) {
  const r = { sm: 'rounded', md: 'rounded-xl', lg: 'rounded-2xl', full: 'rounded-full' };
  return <div className={`skeleton ${r[rounded]} ${className}`} style={{ width, height }} />;
}

export function TrackCardSkeleton() {
  return (
    <div className="flex items-center gap-3.5 px-3.5 py-3">
      <Skeleton width="16px" height="12px" rounded="sm" className="flex-shrink-0" />
      <Skeleton width="44px" height="44px" rounded="lg" className="flex-shrink-0" />
      <div className="flex-1 space-y-2">
        <Skeleton width="60%" height="12px" />
        <Skeleton width="38%" height="10px" />
      </div>
      <Skeleton width="28px" height="10px" rounded="sm" />
    </div>
  );
}
