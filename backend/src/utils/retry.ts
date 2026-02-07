import { logger } from './logger';

interface RetryOptions {
  maxRetries: number;
  baseDelayMs: number;
  maxDelayMs: number;
  timeout: number;
}

const defaultOptions: RetryOptions = {
  maxRetries: 3,
  baseDelayMs: 1000,
  maxDelayMs: 10000,
  timeout: 30000,
};

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function calculateExponentialBackoff(
  attempt: number,
  baseDelayMs: number,
  maxDelayMs: number
): number {
  // Exponential backoff with jitter
  const exponentialDelay = baseDelayMs * Math.pow(2, attempt);
  const jitter = Math.random() * 1000;
  return Math.min(exponentialDelay + jitter, maxDelayMs);
}

export async function retryWithExponentialBackoff<T>(
  fn: () => Promise<T>,
  options?: Partial<RetryOptions>,
  operationName?: string
): Promise<T> {
  const opts = { ...defaultOptions, ...options };
  let lastError: Error | null = null;

  for (let attempt = 0; attempt <= opts.maxRetries; attempt++) {
    try {
      // Create a timeout wrapper
      const result = await Promise.race([
        fn(),
        new Promise<never>((_, reject) =>
          setTimeout(() => reject(new Error('Operation timeout')), opts.timeout)
        ),
      ]);
      
      if (attempt > 0) {
        logger.info(`${operationName || 'Operation'} succeeded after ${attempt} retries`);
      }
      
      return result;
    } catch (error) {
      lastError = error instanceof Error ? error : new Error(String(error));
      
      if (attempt < opts.maxRetries) {
        const delay = calculateExponentialBackoff(
          attempt,
          opts.baseDelayMs,
          opts.maxDelayMs
        );
        
        logger.warn(
          `${operationName || 'Operation'} failed (attempt ${attempt + 1}/${opts.maxRetries + 1}). ` +
          `Retrying in ${Math.round(delay)}ms. Error: ${lastError.message}`
        );
        
        await sleep(delay);
      }
    }
  }

  logger.error(`${operationName || 'Operation'} failed after ${opts.maxRetries + 1} attempts`);
  throw lastError;
}

// Wrapper for axios requests with timeout
export function withTimeout<T>(
  promise: Promise<T>,
  timeoutMs: number,
  operationName?: string
): Promise<T> {
  return Promise.race([
    promise,
    new Promise<never>((_, reject) =>
      setTimeout(
        () => reject(new Error(`${operationName || 'Operation'} timeout after ${timeoutMs}ms`)),
        timeoutMs
      )
    ),
  ]);
}
