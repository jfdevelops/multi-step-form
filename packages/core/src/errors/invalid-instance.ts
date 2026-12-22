import { errorContext } from './error-context.js';
import { createMultiStepFormError } from './multi-step-form-error.js';

export interface InvalidInstanceContext {
  scope: 'instance';
  reason: string;
  instance?: unknown;
  validInstances?: readonly string[];
}

/** Thrown when a form instance name is invalid or not declared. */
export class InvalidInstanceError extends createMultiStepFormError({
  code: 'invalidInstance',
  scope: 'instance',
})
  .defineContext(errorContext<InvalidInstanceContext>())
  .implement(({ context, scope }) => `[${scope}]: ${context.reason}`) {}
