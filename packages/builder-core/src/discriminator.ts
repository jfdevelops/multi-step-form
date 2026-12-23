import type { SchemaNode, SchemaNodeOf } from './schema.js';

export type DiscriminatorValue = string | number | boolean;

export interface Discriminator {
  /** The property whose value tells the options apart, e.g. `kind`. */
  key: string;
  /** The option each of the property's values belongs to. */
  options: ReadonlyMap<DiscriminatorValue, SchemaNodeOf<'object'>>;
}

function isObjectNode(node: SchemaNode): node is SchemaNodeOf<'object'> {
  return node.kind === 'object';
}

/** The fixed values a property allows, or `undefined` when it isn't limited to some. */
function getFixedValues(
  node: SchemaNode | undefined,
): readonly DiscriminatorValue[] | undefined {
  if (!node || node.optional || node.nullable) {
    return undefined;
  }

  if (node.kind === 'literal') {
    return [node.value];
  }

  return node.kind === 'enum' ? node.values : undefined;
}

function mapOptionsByValue(
  options: readonly SchemaNodeOf<'object'>[],
  key: string,
) {
  const optionsByValue = new Map<DiscriminatorValue, SchemaNodeOf<'object'>>();

  for (const option of options) {
    const property = option.properties.find((entry) => entry.key === key);
    const values = getFixedValues(property?.schema);

    if (!values) {
      return undefined;
    }

    for (const value of new Set(values)) {
      if (optionsByValue.has(value)) {
        return undefined;
      }

      optionsByValue.set(value, option);
    }
  }

  return optionsByValue;
}

/**
 * Finds the property that tells a union's options apart: one every option requires, with fixed
 * values no two options share. A value then only has to be checked against one option, whose own
 * issues say what is wrong.
 */
export function findDiscriminator(
  node: SchemaNodeOf<'union'>,
): Discriminator | undefined {
  const options = node.options.filter(isObjectNode);
  const [first] = options;

  if (
    !first ||
    options.length < 2 ||
    options.length !== node.options.length ||
    options.some((option) => option.optional || option.nullable)
  ) {
    return undefined;
  }

  for (const { key } of first.properties) {
    const optionsByValue = mapOptionsByValue(options, key);

    if (optionsByValue) {
      return { key, options: optionsByValue };
    }
  }

  return undefined;
}
