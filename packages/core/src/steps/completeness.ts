import {
  allowsStandardValidation,
  type StandardSchemaValidator,
} from '@/utils/validator';

export interface StepCompletenessDefinition {
  isComplete?: unknown;
  validateFields?: unknown;
}

interface CompletenessResult {
  definition: StepCompletenessDefinition;
  isComplete: boolean;
}

/**
 * Results by a step's `fields` object. Fields are replaced rather than mutated, so the same
 * object always holds the same values.
 */
const resultsByFields = new WeakMap<object, CompletenessResult>();

/** Reads each field's current value, keyed by field name. */
export function getFieldValues(fields: object): Record<string, unknown> {
  return Object.fromEntries(
    Object.entries(fields).map(([name, field]) => [
      name,
      typeof field === 'object' && field !== null && 'defaultValue' in field
        ? field.defaultValue
        : undefined,
    ]),
  );
}

function evaluateCompleteness(
  definition: StepCompletenessDefinition,
  fields: object,
) {
  if (typeof definition.isComplete === 'function') {
    return Boolean(definition.isComplete(getFieldValues(fields)));
  }

  if (definition.validateFields) {
    return allowsStandardValidation(
      definition.validateFields as StandardSchemaValidator,
      getFieldValues(fields),
    );
  }

  return true;
}

/**
 * Whether a step's field values satisfy its definition. An explicit `isComplete` wins over
 * `validateFields`, and a step with neither is always complete.
 *
 * The result is reused until the step's fields or definition change, so updating one step
 * doesn't run the others' validators.
 */
export function resolveStepCompleteness(
  definition: StepCompletenessDefinition,
  fields: object,
) {
  const previous = resultsByFields.get(fields);

  if (previous?.definition === definition) {
    return previous.isComplete;
  }

  const isComplete = evaluateCompleteness(definition, fields);

  resultsByFields.set(fields, { definition, isComplete });

  return isComplete;
}
