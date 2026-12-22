import { errorContext } from './error-context.js';
import { createMultiStepFormError } from './multi-step-form-error.js';

export interface InvalidStepConfigContext {
  scope: 'stepConfig';
  reason: string;
  key?: unknown;
  value?: unknown;
  expected?: unknown;
}

/** Thrown when a step's configuration is invalid. */
export class InvalidStepConfigError extends createMultiStepFormError({
  code: 'invalidStepConfig',
  scope: 'stepConfig',
})
  .defineContext(errorContext<InvalidStepConfigContext>())
  .implement(({ context, scope }) => `[${scope}]: ${context.reason}`) {}
