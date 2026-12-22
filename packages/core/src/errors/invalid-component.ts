import { errorContext } from './error-context.js';
import { createMultiStepFormError } from './multi-step-form-error.js';

export interface InvalidComponentContext {
  scope: 'component';
  reason: string;
  component?: string;
  argument?: string;
  value?: unknown;
}

/** Thrown when a component helper receives an invalid argument. */
export class InvalidComponentError extends createMultiStepFormError({
  code: 'invalidComponent',
  scope: 'component',
})
  .defineContext(errorContext<InvalidComponentContext>())
  .implement(({ context, scope }) => `[${scope}]: ${context.reason}`) {}
