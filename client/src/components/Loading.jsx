export default function Loading({ fullscreen = false, size = 'md', text }) {
  const sizes = {
    sm: 'w-4 h-4 border-2',
    md: 'w-8 h-8 border-3',
    lg: 'w-12 h-12 border-4'
  };

  const style = fullscreen ? {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: '100vh',
    background: 'var(--background)'
  } : {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '40px'
  };

  return (
    <div style={style} role="status" aria-live="polite" aria-label="Loading">
      <div className="flex flex-col items-center gap-3">
        <svg
          className={`loading-spinner ${sizes[size]}`}
          xmlns="http://www.w3.org/2000/svg"
          fill="none"
          viewBox="0 0 24 24"
          style={{ color: 'var(--primary)' }}
        >
          <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="3" strokeOpacity="0.25" />
          <path
            d="M12 2a10 10 0 0 1 10 10"
            stroke="currentColor"
            strokeWidth="3"
            strokeLinecap="round"
          >
            <animateTransform
              attributeName="transform"
              type="rotate"
              from="0 12 12"
              to="360 12 12"
              dur="1s"
              repeatCount="indefinite"
            />
          </path>
        </svg>
        {text && <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>{text}</p>}
      </div>
    </div>
  );
}

export function Skeleton({ className, ...props }) {
  return (
    <div className={`skeleton ${className || ''}`} {...props} />
  );
}

export function ProductCardSkeleton() {
  return (
    <div className="card product-card">
      <Skeleton className="product-image" style={{ aspectRatio: '1' }} />
      <div className="product-info" style={{ padding: '20px' }}>
        <Skeleton style={{ height: '12px', width: '60%', marginBottom: '8px' }} />
        <Skeleton style={{ height: '16px', width: '80%', marginBottom: '8px' }} />
        <Skeleton style={{ height: '16px', width: '40%', marginBottom: '12px' }} />
        <Skeleton style={{ height: '24px', width: '100%', borderRadius: 'var(--radius)' }} />
      </div>
    </div>
  );
}

export function CategoryCardSkeleton() {
  return (
    <div className="category-card">
      <Skeleton className="category-image" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
      <div className="category-overlay">
        <Skeleton style={{ height: '24px', width: '60%', marginBottom: '4px' }} />
        <Skeleton style={{ height: '16px', width: '40%' }} />
      </div>
    </div>
  );
}

export function DashboardStatSkeleton() {
  return (
    <div className="stat-card">
      <Skeleton className="stat-icon" style={{ width: '56px', height: '56px', borderRadius: 'var(--radius)' }} />
      <div>
        <Skeleton className="stat-value" style={{ height: '32px', width: '80px' }} />
        <Skeleton className="stat-label" style={{ height: '16px', width: '100px' }} />
      </div>
    </div>
  );
}

export function TableSkeleton({ rows = 5 }) {
  return (
    <div className="data-table-wrapper">
      <table className="data-table">
        <thead>
          <tr>
            <th><Skeleton style={{ height: '12px', width: '80px' }} /></th>
            <th><Skeleton style={{ height: '12px', width: '100px' }} /></th>
            <th><Skeleton style={{ height: '12px', width: '80px' }} /></th>
            <th><Skeleton style={{ height: '12px', width: '80px' }} /></th>
            <th><Skeleton style={{ height: '12px', width: '80px' }} /></th>
          </tr>
        </thead>
        <tbody>
          {Array.from({ length: rows }).map((_, i) => (
            <tr key={i}>
              <td><Skeleton style={{ height: '16px', width: '60px' }} /></td>
              <td><Skeleton style={{ height: '16px', width: '120px' }} /></td>
              <td><Skeleton style={{ height: '16px', width: '80px' }} /></td>
              <td><Skeleton style={{ height: '16px', width: '80px' }} /></td>
              <td><Skeleton style={{ height: '36px', width: '80px', borderRadius: 'var(--radius)' }} /></td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}