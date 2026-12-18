import { useLoaderData, Link } from 'react-router-dom';
import { pagesAPI } from '../utils/api';
import { Loading } from '../components/Loading';
import { ChevronLeft } from 'lucide-react';

export async function loader({ params }) {
  const page = await pagesAPI.getBySlug(params.slug);
  return { page: page.data };
}

export default function PageView() {
  const { page } = useLoaderData();

  if (!page) {
    return (
      <div className="not-found">
        <div className="not-found-code">404</div>
        <h1 className="not-found-title">Page Not Found</h1>
        <p className="not-found-message">The page you're looking for doesn't exist or has been moved.</p>
        <Link to="/" className="btn btn-primary">
          <ChevronLeft size={20} style={{ marginRight: '8px' }} />
          Back to Home
        </Link>
      </div>
    );
  }

  return (
    <div style={{ padding: '60px 0' }}>
      <div className="container" style={{ maxWidth: '800px' }}>
        <nav className="breadcrumb" aria-label="Breadcrumb" style={{ marginBottom: '32px' }}>
          <Link to="/">Home</Link>
          <span className="breadcrumb-separator">/</span>
          <span aria-current="page">{page.title}</span>
        </nav>

        <header style={{ marginBottom: '40px' }}>
          <h1 style={{ fontSize: '2.5rem', marginBottom: '16px' }}>{page.title}</h1>
          {page.meta_description && (
            <p style={{ color: 'var(--text-secondary)', fontSize: '1.1rem' }}>{page.meta_description}</p>
          )}
        </header>

        <article style={{ lineHeight: '1.8', fontSize: '1.05rem' }}>
          <div dangerouslySetInnerHTML={{ __html: page.content || '<p>Content not available.</p>' }} />
        </article>
      </div>
    </div>
  );
}