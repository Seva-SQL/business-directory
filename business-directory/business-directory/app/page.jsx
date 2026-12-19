import Link from 'next/link';
import { getAllBusinesses } from '../lib/supabase';
export const revalidate = 60;
export default async function HomePage() {
  const businesses = await getAllBusinesses();
  return (
    <div>
      <h1>Business Directory</h1>
      <p>Structured local listings accessible in Russian, English, and Hebrew.</p>
      <ul style={{ listStyle: 'none', padding: 0 }}>
        {businesses.map((b) => (
          <li key={b.slug} style={{ border: '1px solid #e5e7eb', borderRadius: '8px', padding: '16px', marginBottom: '12px' }}>
            <h2 style={{ margin: '0 0 8px' }}>{b.canonical_name || b.slug}</h2>
            <p style={{ margin: '0 0 8px', color: '#555' }}>{b.entity_type || 'LocalBusiness'} {b.city ? `• ${b.city}` : ''} {b.phone ? `• ${b.phone}` : ''}</p>
            <div style={{ display: 'flex', gap: '12px' }}>
              <Link href={`/ru/b/${b.slug}`}>Русский</Link>
              <Link href={`/en/b/${b.slug}`}>English</Link>
              <Link href={`/he/b/${b.slug}`}>עברית</Link>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}