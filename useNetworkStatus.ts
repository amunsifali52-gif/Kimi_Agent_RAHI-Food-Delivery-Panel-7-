import { useState, useEffect, useCallback } from 'react';
import { toast } from 'sonner';
import { trackEvent } from '@/firebase/config';

interface NetworkStatus {
  isOnline: boolean;
  isSlowConnection: boolean;
  lastOnlineAt: Date | null;
  lastOfflineAt: Date | null;
}

/**
 * Hook to monitor network status and handle offline/online transitions
 */
export function useNetworkStatus(): NetworkStatus {
  const [status, setStatus] = useState<NetworkStatus>({
    isOnline: navigator.onLine,
    isSlowConnection: false,
    lastOnlineAt: navigator.onLine ? new Date() : null,
    lastOfflineAt: navigator.onLine ? null : new Date(),
  });

  const checkConnectionSpeed = useCallback(async () => {
    try {
      const startTime = performance.now();
      const response = await fetch('/ping.txt', { 
        method: 'HEAD',
        cache: 'no-store',
      });
      const endTime = performance.now();
      const duration = endTime - startTime;
      
      // Consider connection slow if ping takes more than 1 second
      const isSlow = duration > 1000;
      
      setStatus(prev => ({
        ...prev,
        isSlowConnection: isSlow,
      }));
    } catch {
      setStatus(prev => ({
        ...prev,
        isSlowConnection: true,
      }));
    }
  }, []);

  useEffect(() => {
    const handleOnline = () => {
      setStatus(prev => ({
        ...prev,
        isOnline: true,
        lastOnlineAt: new Date(),
      }));
      
      toast.success('You are back online!', {
        description: 'Syncing your data...',
      });
      
      trackEvent('network_online');
      
      // Check connection speed
      checkConnectionSpeed();
    };

    const handleOffline = () => {
      setStatus(prev => ({
        ...prev,
        isOnline: false,
        lastOfflineAt: new Date(),
      }));
      
      toast.warning('You are offline', {
        description: 'Some features may be unavailable.',
        duration: 5000,
      });
      
      trackEvent('network_offline');
    };

    // Add event listeners
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    // Initial speed check
    if (navigator.onLine) {
      checkConnectionSpeed();
    }

    // Periodic speed check
    const intervalId = setInterval(() => {
      if (navigator.onLine) {
        checkConnectionSpeed();
      }
    }, 30000); // Check every 30 seconds

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
      clearInterval(intervalId);
    };
  }, [checkConnectionSpeed]);

  return status;
}

export default useNetworkStatus;
