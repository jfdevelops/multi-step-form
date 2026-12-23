/**
 * Treats a schema as the set of values it allows: rules another rule already covers are dropped,
 * and limits no value can satisfy together are reported.
 */
import type { SchemaCheck, SchemaNode } from './schema.js';
import { defaultCheckMessage } from './validators/checks.js';

interface Bound {
  value: number;
  check: SchemaCheck;
}

/** A bound on a node's length or value. Dates compare by time. */
function toBoundValue(node: SchemaNode, value: number | string) {
  return node.kind === 'date' ? new Date(value).getTime() : Number(value);
}

/** Whether a check limits a node's length or value. */
export function isBoundCheck(check: SchemaCheck) {
  return ['minLength', 'maxLength', 'length', 'min', 'max'].includes(
    check.check,
  );
}

/** The least length or value a check allows, if it sets one. */
function getLowerBound(node: SchemaNode, check: SchemaCheck) {
  switch (check.check) {
    case 'minLength':
    case 'length':
    case 'min':
      return toBoundValue(node, check.value);
    default:
      return undefined;
  }
}

/** The greatest length or value a check allows, if it sets one. */
function getUpperBound(node: SchemaNode, check: SchemaCheck) {
  switch (check.check) {
    case 'maxLength':
    case 'length':
    case 'max':
      return toBoundValue(node, check.value);
    default:
      return undefined;
  }
}

/** Whether every value `check` accepts is also accepted by `other`. */
function impliesCheck(
  node: SchemaNode,
  check: SchemaCheck,
  other: SchemaCheck,
) {
  switch (other.check) {
    case 'minLength':
    case 'min': {
      const lower = getLowerBound(node, check);

      return lower !== undefined && lower >= toBoundValue(node, other.value);
    }
    case 'maxLength':
    case 'max': {
      const upper = getUpperBound(node, check);

      return upper !== undefined && upper <= toBoundValue(node, other.value);
    }
    case 'length':
      return check.check === 'length' && check.value === other.value;
    case 'pattern':
      return (
        check.check === 'pattern' &&
        check.value === other.value &&
        (check.flags ?? '') === (other.flags ?? '')
      );
    case 'equalsField':
      return check.check === 'equalsField' && check.field === other.field;
    default:
      return check.check === other.check;
  }
}

/**
 * Whether a check's message says something a stricter check's wouldn't: one the author wrote, or
 * the "Required" of a text's `minLength: 1`.
 */
function hasOwnMessage(check: SchemaCheck) {
  return (
    check.message !== undefined ||
    (check.check === 'minLength' && check.value === 1)
  );
}

/**
 * Drops checks another check covers, unless that would lose a message the author would see. A
 * later check covered by an earlier one never decides anything, since the earlier fails first.
 */
function removeImpliedChecks(node: SchemaNode, checks: readonly SchemaCheck[]) {
  return checks.filter((check, index) => {
    const message = defaultMessage(node, check);

    return !checks.some((other, otherIndex) => {
      if (otherIndex === index || !impliesCheck(node, other, check)) {
        return false;
      }

      if (otherIndex < index) {
        return true;
      }

      // Of two equivalent checks, only the later is dropped.
      return (
        !impliesCheck(node, check, other) &&
        (!hasOwnMessage(check) || defaultMessage(node, other) === message)
      );
    });
  });
}

function defaultMessage(node: SchemaNode, check: SchemaCheck) {
  return check.message ?? defaultCheckMessage(check, node);
}

/** Puts a plain nested union's options directly in the outer one, and drops repeated options. */
function normalizeOptions(options: readonly SchemaNode[]) {
  const flattened = options.map(normalizeSchema).flatMap((option) => {
    const isPlainUnion =
      option.kind === 'union' &&
      !option.optional &&
      !option.nullable &&
      option.message === undefined;

    return isPlainUnion ? option.options : [option];
  });
  const byShape = new Map(
    flattened.map((option) => [JSON.stringify(option), option]),
  );

  return [...byShape.values()];
}

/**
 * Returns an equivalent schema without redundant rules: checks a stricter one covers, repeated
 * enum values, and nested or repeated union options.
 */
export function normalizeSchema(node: SchemaNode): SchemaNode {
  const checks = node.checks && removeImpliedChecks(node, node.checks);
  const normalized: SchemaNode = checks ? { ...node, checks } : { ...node };

  switch (normalized.kind) {
    case 'enum':
      return { ...normalized, values: [...new Set(normalized.values)] };
    case 'object':
      return {
        ...normalized,
        properties: normalized.properties.map((property) => ({
          ...property,
          schema: normalizeSchema(property.schema),
        })),
      };
    case 'array':
      return { ...normalized, item: normalizeSchema(normalized.item) };
    case 'record':
      return { ...normalized, value: normalizeSchema(normalized.value) };
    case 'union':
      return { ...normalized, options: normalizeOptions(normalized.options) };
    default:
      return normalized;
  }
}

/** An unset bound is `undefined`, and one an author is still typing can be `NaN`. */
function isKnown(value: number | undefined): value is number {
  return value !== undefined && !Number.isNaN(value);
}

function describeBounds(node: SchemaNode, lower: Bound, upper: Bound) {
  return `"${defaultMessage(node, lower.check)}" and "${defaultMessage(node, upper.check)}"`;
}

/**
 * The reason no value can pass a node's limits on length or value, or `undefined` when they don't
 * conflict. Doesn't compare other checks, such as patterns, or look at the node's children.
 */
export function findContradiction(node: SchemaNode): string | undefined {
  const checks = node.checks ?? [];
  const isInteger = checks.some((check) => check.check === 'integer');
  let lower: Bound | undefined;
  let upper: Bound | undefined;

  for (const check of checks) {
    const lowerValue = getLowerBound(node, check);
    const upperValue = getUpperBound(node, check);

    if (isKnown(lowerValue) && (!lower || lowerValue > lower.value)) {
      lower = { value: lowerValue, check };
    }

    if (isKnown(upperValue) && (!upper || upperValue < upper.value)) {
      upper = { value: upperValue, check };
    }
  }

  if (!lower || !upper) {
    return undefined;
  }

  const least = isInteger ? Math.ceil(lower.value) : lower.value;
  const greatest = isInteger ? Math.floor(upper.value) : upper.value;

  if (least <= greatest) {
    return undefined;
  }

  // Fractions fit between these bounds, so the whole-number rule is part of the conflict.
  const subject = lower.value <= upper.value ? 'whole number' : 'value';

  return `No ${subject} can pass both ${describeBounds(node, lower, upper)}`;
}
