import { errorContext } from './error-context.js';
import { createMultiStepFormError } from './multi-step-form-error.js';

export interface InvalidFormConfigContext {
  scope: 'formConfig';
  reason: string;
  property?: string;
  value?: unknown;
  expected?: unknown;
}

/** Thrown when the form's configuration is invalid. */
export class InvalidFormConfigError extends createMultiStepFormError({
  code: 'invalidFormConfig',
  scope: 'formConfig',
})
  .defineContext(errorContext<InvalidFormConfigContext>())
  .implement(({ context, scope }) => `[${scope}]: ${context.reason}`) {}
