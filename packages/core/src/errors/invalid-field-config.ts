import { errorContext } from './error-context.js';
import { createMultiStepFormError } from './multi-step-form-error.js';

export interface InvalidFieldConfigContext {
  scope: 'fieldConfig';
  reason: string;
  field?: unknown;
  value?: unknown;
  expected?: unknown;
}

/** Thrown when a field's configuration is invalid. */
export class InvalidFieldConfigError extends createMultiStepFormError({
  code: 'invalidFieldConfig',
  scope: 'fieldConfig',
})
  .defineContext(errorContext<InvalidFieldConfigContext>())
  .implement(({ context, scope }) => `[${scope}]: ${context.reason}`) {}
