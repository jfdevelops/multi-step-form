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
  .defineContext((context: InvalidStepContext) => context)
  .implement(({ context, scope }) => `[${scope}]: ${context.reason}`) {}
