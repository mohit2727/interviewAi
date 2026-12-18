'use client';

import { useCallback, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { api, ApiError, clearToken, Interview } from './api';

export function useInterviews() {
  const router = useRouter();
  const [items, setItems] = useState<Interview[] | null>(null);
  const [error, setError] = useState('');

  const load = useCallback(() => {
    setError('');
    api<{ interviews: Interview[] }>('/api/v1/interviews')
      .then((r) => setItems(r.interviews))
      .catch((err: ApiError) => {
        if (err.status === 401) {
          clearToken();
          router.replace('/login');
        } else setError(err.message);
      });
  }, [router]);

  useEffect(() => {
    load();
  }, [load]);

  return { items, error, reload: load };
}
