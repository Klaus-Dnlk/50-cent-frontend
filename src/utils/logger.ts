/**
 * Structured client logger with log levels and PII sanitization.
 * Senior competency: logging libraries, exception handling, redact PII before sinks.
 *
 * Levels: error > warn > info > debug
 * Production sink can be swapped for Sentry / logging API without changing call sites.
 */

type LogLevel = 'error' | 'warn' | 'info' | 'debug';
type LogContext = Record<string, unknown>;

const LOG_LEVELS: Record<LogLevel, number> = {
  error: 0,
  warn: 1,
  info: 2,
  debug: 3,
};

const REDACT_KEYS = [
  'password',
  'token',
  'authorization',
  'ssn',
  'email',
  'phone',
  'creditcard',
  'cardnumber',
  'cvv',
  'secret',
  'apikey',
];

const currentLevel: number =
  process.env.NODE_ENV === 'production' ? LOG_LEVELS.warn : LOG_LEVELS.debug;

function sanitizeValue(value: unknown): unknown {
  if (value == null || typeof value !== 'object') {
    return value;
  }
  if (Array.isArray(value)) {
    return value.map(sanitizeValue);
  }
  return Object.fromEntries(
    Object.entries(value as Record<string, unknown>).map(([key, val]) => {
      const lower = key.toLowerCase().replace(/[_-]/g, '');
      if (REDACT_KEYS.some((r) => lower.includes(r))) {
        return [key, '[REDACTED]'];
      }
      return [key, sanitizeValue(val)];
    }),
  );
}

function write(level: LogLevel, message: string, context: LogContext = {}): void {
  if (LOG_LEVELS[level] > currentLevel) {
    return;
  }

  const payload = {
    level,
    msg: message,
    ts: new Date().toISOString(),
    ...(sanitizeValue(context) as LogContext),
  };

  // eslint-disable-next-line no-console
  const sink = console[level] || console.log;
  sink(`[${level}]`, message, payload);
}

export const logger = {
  debug: (message: string, context?: LogContext) =>
    write('debug', message, context),
  info: (message: string, context?: LogContext) =>
    write('info', message, context),
  warn: (message: string, context?: LogContext) =>
    write('warn', message, context),
  error: (message: string, error?: unknown, context: LogContext = {}) => {
    write('error', message, {
      ...context,
      errorMessage: error instanceof Error ? error.message : String(error ?? ''),
      errorName: error instanceof Error ? error.name : undefined,
    });
  },
  captureException: (error: unknown, context: LogContext = {}) => {
    logger.error('Unhandled exception', error, context);
  },
};

export default logger;
