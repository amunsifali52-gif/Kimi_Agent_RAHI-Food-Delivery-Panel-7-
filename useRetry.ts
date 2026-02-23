import { useState, useCallback } from 'react';
import { toast } from 'sonner';

interface RetryOptions {
  maxRetries?: number;
  retryDelay?: number;
  onRetry?: (attempt: number, error: Error) => void;
  onMaxRetriesReached?: (error: Error) => void;
}

interface RetryResult<T> {
  execute: (fn: () => Promise<T>) => Promise<T>;
  isRetrying: boolean;
  retryCount: number;
  reset: () => void;
}

/**
 * Hook for adding retry logic to async operations
 */
export function useRetry<T = any>(options: RetryOptions = {}): RetryResult<T> {
  const {
    maxRetries = 3,
    retryDelay = 1000,
    onRetry,
    onMaxRetriesReached,
  } = options;

  const [retryCount, setRetryCount] = useState(0);
  const [isRetrying, setIsRetrying] = useState(false);

  const sleep = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

  const execute = useCallback(
    async (fn: () => Promise<T>): Promise<T> => {
      setRetryCount(0);
      
      for (let attempt = 0; attempt <= maxRetries; attempt++) {
        try {
          setIsRetrying(attempt > 0);
          const result = await fn();
          setIsRetrying(false);
          return result;
        } catch (error) {
          const err = error instanceof Error ? error : new Error(String(error));
          
          if (attempt < maxRetries) {
            setRetryCount(attempt + 1);
            onRetry?.(attempt + 1, err);
            
            // Show retry toast
            if (attempt === 0) {
              toast.info('Connection issue. Retrying...', {
                duration: 2000,
              });
            }
            
            // Wait before retry with exponential backoff
            const delay = retryDelay * Math.pow(2, attempt);
            await sleep(delay);
          } else {
            setIsRetrying(false);
            onMaxRetriesReached?.(err);
            throw err;
          }
        }
      }
      
      throw new Error('Max retries exceeded');
    },
    [maxRetries, retryDelay, onRetry, onMaxRetriesReached]
  );

  const reset = useCallback(() => {
    setRetryCount(0);
    setIsRetrying(false);
  }, []);

  return {
    execute,
    isRetrying,
    retryCount,
    reset,
  };
}

export default useRetry;
