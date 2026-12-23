import { createMultiStepFormError } from './multi-step-form-error.js';

export interface InvalidFieldContext {
  scope: 'field';
  reason: string;
  targetStep?: unknown;
  field?: unknown;
  validFields?: unknown[];
}

/** Thrown when a field does not exist on its step. */
export class InvalidFieldError extends createMultiStepFormError({
  code: 'invalidField',
  scope: 'field',
})
  .defineContext((context: InvalidFieldContext) => context)
  .implement(({ context, scope }) => `[${scope}]: ${context.reason}`) {}
