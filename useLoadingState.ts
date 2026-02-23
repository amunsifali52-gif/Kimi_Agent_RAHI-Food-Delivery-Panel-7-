import { useState, useCallback } from 'react';

type LoadingState = 'idle' | 'loading' | 'success' | 'error';

interface LoadingStateOptions {
  onError?: (error: Error) => void;
  onSuccess?: () => void;
}

interface LoadingStateResult<T> {
  state: LoadingState;
  data: T | null;
  error: Error | null;
  isLoading: boolean;
  isSuccess: boolean;
  isError: boolean;
  execute: (asyncFunction: () => Promise<T>) => Promise<T | null>;
  reset: () => void;
  setData: (data: T) => void;
}

/**
 * Hook for managing loading states with automatic error handling
 */
export function useLoadingState<T = any>(
  options: LoadingStateOptions = {}
): LoadingStateResult<T> {
  const [state, setState] = useState<LoadingState>('idle');
  const [data, setData] = useState<T | null>(null);
  const [error, setError] = useState<Error | null>(null);

  const execute = useCallback(
    async (asyncFunction: () => Promise<T>): Promise<T | null> => {
      setState('loading');
      setError(null);

      try {
        const result = await asyncFunction();
        setData(result);
        setState('success');
        options.onSuccess?.();
        return result;
      } catch (err) {
        const error = err instanceof Error ? err : new Error(String(err));
        setError(error);
        setState('error');
        options.onError?.(error);
        return null;
      }
    },
    [options]
  );

  const reset = useCallback(() => {
    setState('idle');
    setData(null);
    setError(null);
  }, []);

  const setDataCallback = useCallback((newData: T) => {
    setData(newData);
  }, []);

  return {
    state,
    data,
    error,
    isLoading: state === 'loading',
    isSuccess: state === 'success',
    isError: state === 'error',
    execute,
    reset,
    setData: setDataCallback,
  };
}

export default useLoadingState;
