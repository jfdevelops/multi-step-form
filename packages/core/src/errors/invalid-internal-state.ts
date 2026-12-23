import { createMultiStepFormError } from './multi-step-form-error.js';

export interface InvalidInternalStateContext {
  scope: 'internal';
  reason: string;
  operation?: string;
  value?: unknown;
}

/** Thrown when the form's internal state is inconsistent. */
export class InvalidInternalStateError extends createMultiStepFormError({
  code: 'invalidInternalState',
  scope: 'internal',
})
  .defineContext((context: InvalidInternalStateContext) => context)
  .implement(({ context, scope }) => `[${scope}]: ${context.reason}`) {}
