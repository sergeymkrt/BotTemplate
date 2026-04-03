export interface Logger {
  debug: (...args: unknown[]) => void;
  info: (...args: unknown[]) => void;
  warn: (...args: unknown[]) => void;
  error: (...args: unknown[]) => void;
}

function line(level: string, args: unknown[]): void {
  const ts = new Date().toISOString();
  console[level === 'error' ? 'error' : 'log'](`[${ts}] [${level}]`, ...args);
}

export function createLogger(level: 'debug' | 'info' | 'warn' | 'error' = 'info'): Logger {
  const levels = ['debug', 'info', 'warn', 'error'] as const;
  const min = levels.indexOf(level);

  return {
    debug: (...args) => {
      if (min <= 0) line('debug', args);
    },
    info: (...args) => {
      if (min <= 1) line('info', args);
    },
    warn: (...args) => {
      if (min <= 2) line('warn', args);
    },
    error: (...args) => {
      line('error', args);
    },
  };
}
