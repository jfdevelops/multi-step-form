import type { StandardSchemaV1 } from '@standard-schema/spec';

/**
 * Describes the context of an error this library throws, for
 * `createMultiStepFormError(…).defineContext(…)`.
 *
 * The context is only checked by TypeScript. Every caller is typed, so shipping a runtime
 * validator for it would cost each application its size and startup time for nothing.
 *
 * ```ts
 * defineContext(errorContext<InvalidFieldContext>())
 * ```
 */
export function errorContext<context extends object>(): StandardSchemaV1<
  context,
  context
> {
  return {
    '~standard': {
      version: 1,
      vendor: 'multi-step-form',
      validate: (value) => ({ value: value as context }),
    },
  };
}
