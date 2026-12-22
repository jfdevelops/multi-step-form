import { errorContext } from './error-context.js';
import { createMultiStepFormError } from './multi-step-form-error.js';

export interface InvalidContextContext {
  scope: 'context';
  reason: string;
  stepData?: unknown;
  value?: unknown;
  expected?: unknown;
}

/** Thrown when step data is missing or has an unexpected shape. */
export class InvalidContextError extends createMultiStepFormError({
  code: 'invalidContext',
  scope: 'context',
})
  .defineContext(errorContext<InvalidContextContext>())
  .implement(({ context, scope }) => `[${scope}]: ${context.reason}`) {}
