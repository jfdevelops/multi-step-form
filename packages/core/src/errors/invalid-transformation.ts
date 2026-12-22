import { errorContext } from './error-context.js';
import { createMultiStepFormError } from './multi-step-form-error.js';

export interface InvalidTransformationContext {
  scope: 'transformation';
  reason: string;
  value?: unknown;
  transformation?: unknown;
  validValues?: unknown[];
}

/** Thrown when a name transformation is invalid. */
export class InvalidTransformationError extends createMultiStepFormError({
  code: 'invalidTransformation',
  scope: 'transformation',
})
  .defineContext(errorContext<InvalidTransformationContext>())
  .implement(({ context, scope }) => `[${scope}]: ${context.reason}`) {}
