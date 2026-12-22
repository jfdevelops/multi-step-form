import { errorContext } from './error-context.js';
import { createMultiStepFormError } from './multi-step-form-error.js';

export interface NoActiveInstanceContext {
  scope: 'instance';
  reason: string;
  availableInstances?: readonly string[];
}

/** Thrown when a form with instances is used without an active instance. */
export class NoActiveInstanceError extends createMultiStepFormError({
  code: 'noActiveInstance',
  scope: 'instance',
})
  .defineContext(errorContext<NoActiveInstanceContext>())
  .implement(({ context, scope }) => `[${scope}]: ${context.reason}`) {}
