import { createMultiStepFormError } from './multi-step-form-error.js';

export interface InvalidUpdateContext {
  scope: 'update';
  reason: string;
  targetStep?: unknown;
  fields?: unknown;
  value?: unknown;
  expected?: unknown;
}

/** Thrown when an update targets invalid steps or fields. */
export class InvalidUpdateError extends createMultiStepFormError({
  code: 'invalidUpdate',
  scope: 'update',
})
  .defineContext((context: InvalidUpdateContext) => context)
  .implement(({ context, scope }) => `[${scope}]: ${context.reason}`) {}
