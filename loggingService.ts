import { trackEvent } from '@/firebase/config';

// ==================== LOG LEVELS ====================

type LogLevel = 'debug' | 'info' | 'warn' | 'error' | 'fatal';

interface LogEntry {
  level: LogLevel;
  message: string;
  timestamp: string;
  context?: Record<string, any>;
  error?: Error;
  userId?: string;
  sessionId: string;
}

// ==================== CONFIGURATION ====================

const LOG_LEVELS: Record<LogLevel, number> = {
  debug: 0,
  info: 1,
  warn: 2,
  error: 3,
  fatal: 4,
};

const CURRENT_LOG_LEVEL = import.meta.env.VITE_LOG_LEVEL || 'info';
const IS_PRODUCTION = import.meta.env.PROD;
const MAX_LOG_ENTRIES = 100;

// ==================== IN-MEMORY LOG BUFFER ====================

const logBuffer: LogEntry[] = [];

function addToBuffer(entry: LogEntry): void {
  logBuffer.push(entry);
  if (logBuffer.length > MAX_LOG_ENTRIES) {
    logBuffer.shift();
  }
}

// ==================== SESSION ID ====================

function getSessionId(): string {
  let sessionId = sessionStorage.getItem('raahi_session_id');
  if (!sessionId) {
    sessionId = `session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    sessionStorage.setItem('raahi_session_id', sessionId);
  }
  return sessionId;
}

// ==================== CORE LOGGING ====================

function shouldLog(level: LogLevel): boolean {
  return LOG_LEVELS[level] >= LOG_LEVELS[CURRENT_LOG_LEVEL as LogLevel];
}

function createLogEntry(
  level: LogLevel,
  message: string,
  context?: Record<string, any>,
  error?: Error
): LogEntry {
  return {
    level,
    message,
    timestamp: new Date().toISOString(),
    context,
    error: error ? { name: error.name, message: error.message, stack: error.stack } : undefined,
    userId: getCurrentUserId(),
    sessionId: getSessionId(),
  };
}

function getCurrentUserId(): string | undefined {
  try {
    const authState = localStorage.getItem('auth_state');
    if (authState) {
      const parsed = JSON.parse(authState);
      return parsed.user?.uid;
    }
  } catch {
    // Ignore parsing errors
  }
  return undefined;
}

function sendToAnalytics(entry: LogEntry): void {
  if (IS_PRODUCTION && entry.level !== 'debug') {
    trackEvent('app_log', {
      level: entry.level,
      message: entry.message,
      context: entry.context,
    });
  }
}

function outputToConsole(entry: LogEntry): void {
  if (IS_PRODUCTION && entry.level === 'debug') return;

  const styles: Record<LogLevel, string> = {
    debug: 'color: #6B7280',
    info: 'color: #3B82F6',
    warn: 'color: #F59E0B',
    error: 'color: #EF4444',
    fatal: 'color: #DC2626; font-weight: bold',
  };

  const prefix = `[${entry.level.toUpperCase()}] [${entry.timestamp}]`;
  const style = styles[entry.level];

  if (entry.error) {
    console.log(`%c${prefix} ${entry.message}`, style, entry.error);
  } else if (entry.context) {
    console.log(`%c${prefix} ${entry.message}`, style, entry.context);
  } else {
    console.log(`%c${prefix} ${entry.message}`, style);
  }
}

function log(level: LogLevel, message: string, context?: Record<string, any>, error?: Error): void {
  if (!shouldLog(level)) return;

  const entry = createLogEntry(level, message, context, error);
  addToBuffer(entry);
  outputToConsole(entry);
  sendToAnalytics(entry);

  // Send fatal errors to error tracking service
  if (level === 'fatal') {
    sendToErrorTracking(entry);
  }
}

function sendToErrorTracking(entry: LogEntry): void {
  // In production, send to error tracking service like Sentry
  if (IS_PRODUCTION) {
    // Example: Sentry.captureException(entry.error);
    console.error('FATAL ERROR - Should be sent to tracking service:', entry);
  }
}

// ==================== PUBLIC API ====================

export const logger = {
  debug: (message: string, context?: Record<string, any>) => {
    log('debug', message, context);
  },

  info: (message: string, context?: Record<string, any>) => {
    log('info', message, context);
  },

  warn: (message: string, context?: Record<string, any>) => {
    log('warn', message, context);
  },

  error: (message: string, error?: Error, context?: Record<string, any>) => {
    log('error', message, context, error);
  },

  fatal: (message: string, error?: Error, context?: Record<string, any>) => {
    log('fatal', message, context, error);
  },

  // Track user action
  track: (action: string, params?: Record<string, any>) => {
    log('info', `User action: ${action}`, params);
    trackEvent(action, params);
  },

  // Get recent logs for debugging
  getRecentLogs: (level?: LogLevel): LogEntry[] => {
    if (level) {
      return logBuffer.filter((entry) => entry.level === level);
    }
    return [...logBuffer];
  },

  // Clear log buffer
  clearLogs: () => {
    logBuffer.length = 0;
  },

  // Export logs as JSON
  exportLogs: (): string => {
    return JSON.stringify(logBuffer, null, 2);
  },
};

// ==================== PERFORMANCE MONITORING ====================

interface PerformanceMetric {
  name: string;
  value: number;
  unit: 'ms' | 'bytes' | 'count';
  timestamp: string;
}

const performanceMetrics: PerformanceMetric[] = [];

export const performanceMonitor = {
  // Measure function execution time
  measure: async <T>(name: string, fn: () => Promise<T>): Promise<T> => {
    const start = performance.now();
    try {
      const result = await fn();
      const duration = performance.now() - start;
      performanceMonitor.record(name, duration, 'ms');
      return result;
    } catch (error) {
      const duration = performance.now() - start;
      performanceMonitor.record(`${name}_error`, duration, 'ms');
      throw error;
    }
  },

  // Record a metric
  record: (name: string, value: number, unit: 'ms' | 'bytes' | 'count') => {
    const metric: PerformanceMetric = {
      name,
      value,
      unit,
      timestamp: new Date().toISOString(),
    };
    performanceMetrics.push(metric);

    // Keep only last 100 metrics
    if (performanceMetrics.length > 100) {
      performanceMetrics.shift();
    }

    // Log slow operations
    if (unit === 'ms' && value > 1000) {
      logger.warn(`Slow operation detected: ${name} took ${value}ms`);
    }
  },

  // Get all metrics
  getMetrics: (): PerformanceMetric[] => [...performanceMetrics],

  // Get metrics by name
  getMetricsByName: (name: string): PerformanceMetric[] =>
    performanceMetrics.filter((m) => m.name === name),

  // Clear metrics
  clearMetrics: () => {
    performanceMetrics.length = 0;
  },

  // Report Web Vitals
  reportWebVitals: () => {
    if ('web-vitals' in window) {
      // CLS
      // @ts-ignore
      window.webVitals.getCLS((metric: any) => {
        logger.info('Web Vital: CLS', { value: metric.value });
        performanceMonitor.record('cls', metric.value, 'count');
      });

      // LCP
      // @ts-ignore
      window.webVitals.getLCP((metric: any) => {
        logger.info('Web Vital: LCP', { value: metric.value });
        performanceMonitor.record('lcp', metric.value, 'ms');
      });

      // FID
      // @ts-ignore
      window.webVitals.getFID((metric: any) => {
        logger.info('Web Vital: FID', { value: metric.value });
        performanceMonitor.record('fid', metric.value, 'ms');
      });

      // FCP
      // @ts-ignore
      window.webVitals.getFCP((metric: any) => {
        logger.info('Web Vital: FCP', { value: metric.value });
        performanceMonitor.record('fcp', metric.value, 'ms');
      });

      // TTFB
      // @ts-ignore
      window.webVitals.getTTFB((metric: any) => {
        logger.info('Web Vital: TTFB', { value: metric.value });
        performanceMonitor.record('ttfb', metric.value, 'ms');
      });
    }
  },
};

// ==================== ERROR BOUNDARY INTEGRATION ====================

export function logComponentError(error: Error, errorInfo: React.ErrorInfo): void {
  logger.fatal('React component error', error, {
    componentStack: errorInfo.componentStack,
  });
}

// ==================== EXPORT ====================

export default logger;
