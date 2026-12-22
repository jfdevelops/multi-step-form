import type { path } from '@/utils/path';
import { errorContext } from './error-context.js';
import { createMultiStepFormError } from './multi-step-form-error.js';

export interface UpdateMismatchContext {
  scope: 'update';
  targetStep: string;
  fields: unknown;
  strict: boolean;
  partial: boolean;
  mismatches: path.Mismatch[];
  mismatchDetails: string;
}

/** Thrown when an update's values do not match the step's current shape. */
export class UpdateMismatchError extends createMultiStepFormError({
  code: 'updateMismatch',
  scope: 'update',
})
  .defineContext(errorContext<UpdateMismatchContext>())
  .implement(
    ({ context, scope }) =>
      `[${scope}]: value mismatches for targetStep="${context.targetStep}", fields=${JSON.stringify(
        context.fields,
      )}, strict=${context.strict}, partial=${context.partial}
${context.mismatchDetails}`,
  ) {}
