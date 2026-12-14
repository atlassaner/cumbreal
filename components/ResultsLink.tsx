'use client';

import Link from 'next/link';
import { useSyncExternalStore } from 'react';
import { readResult } from '@/lib/draft';

const never = () => () => {};

// Rendered only in the browser, and only when this device holds a result that still restores.
export default function ResultsLink({ className }: { className?: string }) {
  const has = useSyncExternalStore(never, () => !!readResult().result, () => false);
  if (!has) return null;
  return (
    <li>
      <Link className={className} href="/resultados">
        Ver mis resultados
      </Link>
    </li>
  );
}
