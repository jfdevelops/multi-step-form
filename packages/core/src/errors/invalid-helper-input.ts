import { errorContext } from './error-context.js';
import { createMultiStepFormError } from './multi-step-form-error.js';

export interface InvalidHelperInputContext {
  scope: 'helper';
  reason: string;
  helper?: string;
  value?: unknown;
  expected?: unknown;
}

/** Thrown when a helper function receives invalid input. */
export class InvalidHelperInputError extends createMultiStepFormError({
  code: 'invalidHelperInput',
  scope: 'helper',
})
  .defineContext(errorContext<InvalidHelperInputContext>())
  .implement(({ context, scope }) => `[${scope}]: ${context.reason}`) {}
