import { errorContext } from './error-context.js';
import { createMultiStepFormError } from './multi-step-form-error.js';

export interface InvalidStepContext {
  scope: 'step';
  reason: string;
  targetStep?: unknown;
  validSteps?: unknown[];
}

/** Thrown when a step does not exist. */
export class InvalidStepError extends createMultiStepFormError({
  code: 'invalidStep',
  scope: 'step',
})
  .defineContext(errorContext<InvalidStepContext>())
  .implement(({ context, scope }) => `[${scope}]: ${context.reason}`) {}
