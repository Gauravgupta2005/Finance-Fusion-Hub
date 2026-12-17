import { useCallback, useEffect, useRef, useState } from 'react';

export function useFetch(fetcher, deps = []) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const requestIdRef = useRef(0);
  const mountedRef = useRef(true);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  const execute = useCallback(async () => {
    const currentId = ++requestIdRef.current;
    setLoading(true);
    setError('');
    try {
      const result = await fetcher();
      if (mountedRef.current && currentId === requestIdRef.current) {
        setData(result);
      }
    } catch (err) {
      if (mountedRef.current && currentId === requestIdRef.current) {
        setError(err.friendlyMessage || 'Failed to load data.');
      }
    } finally {
      if (mountedRef.current && currentId === requestIdRef.current) {
        setLoading(false);
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);

  useEffect(() => {
    execute();
  }, [execute]);

  return { data, loading, error, refetch: execute, setData };
}
