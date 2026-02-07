import { CircuitState, CircuitBreakerOptions } from '../types';
import { logger } from './logger';

export interface CircuitBreakerState {
  state: CircuitState;
  failures: number;
  successes: number;
  lastFailureTime: number | null;
  nextAttempt: number;
}

export class CircuitBreaker {
  private state: CircuitBreakerState;
  private options: CircuitBreakerOptions;
  private name: string;

  constructor(name: string, options?: Partial<CircuitBreakerOptions>) {
    this.name = name;
    this.options = {
      failureThreshold: options?.failureThreshold || 5,
      resetTimeout: options?.resetTimeout || 30000, // 30 seconds
      halfOpenRequests: options?.halfOpenRequests || 3,
    };
    this.state = {
      state: 'CLOSED',
      failures: 0,
      successes: 0,
      lastFailureTime: null,
      nextAttempt: 0,
    };
  }

  async execute<T>(fn: () => Promise<T>): Promise<T> {
    // Check if circuit is OPEN
    if (this.state.state === 'OPEN') {
      if (Date.now() < this.state.nextAttempt) {
        logger.warn(`Circuit breaker ${this.name} is OPEN. Request blocked.`);
        throw new Error(`Circuit breaker ${this.name} is OPEN`);
      }
      // Transition to HALF_OPEN
      this.state.state = 'HALF_OPEN';
      this.state.successes = 0;
      logger.info(`Circuit breaker ${this.name} transitioning to HALF_OPEN`);
    }

    try {
      const result = await fn();
      this.onSuccess();
      return result;
    } catch (error) {
      this.onFailure();
      throw error;
    }
  }

  private onSuccess(): void {
    if (this.state.state === 'HALF_OPEN') {
      this.state.successes++;
      if (this.state.successes >= this.options.halfOpenRequests) {
        this.state.state = 'CLOSED';
        this.state.failures = 0;
        this.state.successes = 0;
        logger.info(`Circuit breaker ${this.name} is now CLOSED`);
      }
    } else {
      // Reset failure count on success in CLOSED state
      this.state.failures = 0;
    }
  }

  private onFailure(): void {
    this.state.failures++;
    this.state.lastFailureTime = Date.now();

    if (this.state.state === 'HALF_OPEN') {
      // Immediately open circuit on failure in HALF_OPEN state
      this.tripCircuit();
    } else if (this.state.failures >= this.options.failureThreshold) {
      this.tripCircuit();
    }

    logger.warn(`Circuit breaker ${this.name} failure count: ${this.state.failures}`);
  }

  private tripCircuit(): void {
    this.state.state = 'OPEN';
    this.state.nextAttempt = Date.now() + this.options.resetTimeout;
    logger.error(`Circuit breaker ${this.name} is now OPEN. Will retry at ${new Date(this.state.nextAttempt).toISOString()}`);
  }

  getState(): CircuitState {
    return this.state.state;
  }

  getStats(): CircuitBreakerState {
    return { ...this.state };
  }

  reset(): void {
    this.state = {
      state: 'CLOSED',
      failures: 0,
      successes: 0,
      lastFailureTime: null,
      nextAttempt: 0,
    };
    logger.info(`Circuit breaker ${this.name} has been reset`);
  }
}

// Create circuit breakers for external APIs
export const externalApiACircuitBreaker = new CircuitBreaker('ExternalApiA', {
  failureThreshold: 3,
  resetTimeout: 30000,
  halfOpenRequests: 2,
});

export const externalApiBCircuitBreaker = new CircuitBreaker('ExternalApiB', {
  failureThreshold: 5,
  resetTimeout: 60000,
  halfOpenRequests: 3,
});
