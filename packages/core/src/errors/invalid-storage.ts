import { errorContext } from './error-context.js';
import { createMultiStepFormError } from './multi-step-form-error.js';

export interface InvalidStorageContext {
  scope: 'storage';
  reason: string;
  key?: string;
  operation?: string;
  value?: unknown;
}

/** Thrown when storage cannot be read or written. */
export class InvalidStorageError extends createMultiStepFormError({
  code: 'invalidStorage',
  scope: 'storage',
})
  .defineContext(errorContext<InvalidStorageContext>())
  .implement(({ context, scope }) => `[${scope}]: ${context.reason}`) {}
