export function Skeleton({ className = '', style }) {
  return <div className={`skeleton ${className}`.trim()} style={style} aria-hidden="true" />;
}

export function TaskSkeletonList({ count = 3 }) {
  return (
    <div className="task-list" aria-label="Memuat daftar tugas">
      {Array.from({ length: count }).map((_, index) => (
        <div className="skeleton-card" key={index}>
          <div className="skeleton skeleton-circle" />
          <div className="skeleton-lines">
            <div className="skeleton skeleton-line title" />
            <div className="skeleton skeleton-line meta" />
          </div>
        </div>
      ))}
    </div>
  );
}
