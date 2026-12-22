import { createMultiStepFormError } from '@jfdevelops/multi-step-form-core';
import { errorContext } from '@jfdevelops/multi-step-form-core/_internals';

export interface FormBuilderErrorContext {
  scope: 'builder';
  reason: string;
  /** The builder command or helper that failed, e.g. `fields.add`. */
  operation: string;
  /** The id, key or type the operation was given. */
  target?: unknown;
}

/**
 * Thrown when a builder command, registry lookup or compilation receives input it cannot act on
 * (an unknown id, an unregistered field type, a missing validator adapter, …).
 */
export class FormBuilderError extends createMultiStepFormError({
  code: 'formBuilder',
  scope: 'builder',
})
  .defineContext(errorContext<FormBuilderErrorContext>())
  .implement(
    ({ context, scope }) => `[${scope}:${context.operation}]: ${context.reason}`,
  ) {}
