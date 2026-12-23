import { describe, expect, it } from 'vitest';
import {
  compileDefinition,
  createRegistry,
  DEFINITION_SCHEMA_VERSION,
  findContradiction,
  normalizeSchema,
  validateDefinition,
  type FieldDefinition,
  type FormDefinition,
  type SchemaNode,
} from '../src';

function createDefinition(
  schema: SchemaNode,
  field: Partial<FieldDefinition> = {},
  validator: string | undefined = 'builtin',
): FormDefinition {
  return {
    id: 'form',
    schemaVersion: DEFINITION_SCHEMA_VERSION,
    revision: 0,
    settings: { validator },
    steps: [
      {
        id: 'step',
        title: 'Step',
        fields: [
          {
            id: 'field',
            key: 'value',
            type: 'string',
            schema,
            defaultValue: '',
            ...field,
          },
        ],
      },
    ],
  };
}

function getContradictions(definition: FormDefinition) {
  return validateDefinition(definition, createRegistry()).filter(
    (issue) => issue.code === 'unsatisfiable-schema',
  );
}

function getMessages(definition: FormDefinition, value: unknown) {
  const { validateFields } = compileDefinition(definition).steps.step1!;
  const result = validateFields!['~standard'].validate({ value });

  if (result instanceof Promise) {
    throw new Error('Validators must be synchronous');
  }

  return (result.issues ?? []).map((issue) => issue.message);
}

describe('normalizeSchema', () => {
  it('drops a bound a stricter one covers, in either order', () => {
    const strict = { check: 'min', value: 10 } as const;
    const loose = { check: 'min', value: 0 } as const;

    expect(
      normalizeSchema({ kind: 'number', checks: [loose, strict] }).checks,
    ).toEqual([strict]);
    expect(
      normalizeSchema({ kind: 'number', checks: [strict, loose] }).checks,
    ).toEqual([strict]);
  });

  it('keeps a looser bound whose message would be lost', () => {
    const checks = [
      { check: 'minLength', value: 1, message: 'Required' },
      { check: 'minLength', value: 8 },
    ] as const;

    expect(
      normalizeSchema({ kind: 'string', checks: [...checks] }).checks,
    ).toEqual(checks);
  });

  it('keeps one of two equivalent checks', () => {
    expect(
      normalizeSchema({
        kind: 'string',
        checks: [{ check: 'email' }, { check: 'email' }],
      }).checks,
    ).toEqual([{ check: 'email' }]);
  });

  it('drops length bounds an exact length covers', () => {
    expect(
      normalizeSchema({
        kind: 'string',
        checks: [
          { check: 'length', value: 5 },
          { check: 'minLength', value: 2 },
          { check: 'maxLength', value: 9 },
        ],
      }).checks,
    ).toEqual([{ check: 'length', value: 5 }]);
  });

  it('flattens unions and removes repeated options and values', () => {
    expect(
      normalizeSchema({
        kind: 'union',
        options: [
          { kind: 'string' },
          { kind: 'union', options: [{ kind: 'number' }, { kind: 'string' }] },
          { kind: 'enum', values: ['a', 'a', 'b'] },
        ],
      }),
    ).toEqual({
      kind: 'union',
      options: [
        { kind: 'string' },
        { kind: 'number' },
        { kind: 'enum', values: ['a', 'b'] },
      ],
    });
  });

  it('does not change the schema it is given', () => {
    const schema: SchemaNode = {
      kind: 'array',
      item: {
        kind: 'number',
        checks: [
          { check: 'min', value: 0 },
          { check: 'min', value: 1 },
        ],
      },
    };
    const copy = structuredClone(schema);

    normalizeSchema(schema);
    expect(schema).toEqual(copy);
  });
});

describe('findContradiction', () => {
  it.each<[string, SchemaNode]>([
    ['numbers', { kind: 'number', checks: [{ check: 'min', value: 10 }, { check: 'max', value: 5 }] }],
    ['text lengths', { kind: 'string', checks: [{ check: 'minLength', value: 9 }, { check: 'maxLength', value: 3 }] }],
    ['different exact lengths', { kind: 'string', checks: [{ check: 'length', value: 2 }, { check: 'length', value: 3 }] }],
    ['dates', { kind: 'date', checks: [{ check: 'min', value: '2026-02-01' }, { check: 'max', value: '2026-01-01' }] }],
  ])('finds one between %s', (_name, schema) => {
    expect(findContradiction(schema)).toMatch(/^No value can pass both /);
  });

  it('names the whole-number rule when only it rules every value out', () => {
    expect(
      findContradiction({
        kind: 'number',
        checks: [
          { check: 'integer' },
          { check: 'min', value: 1.2 },
          { check: 'max', value: 1.8 },
        ],
      }),
    ).toBe(
      'No whole number can pass both "Must be at least 1.2" and "Must be at most 1.8"',
    );
  });

  it('allows bounds that meet', () => {
    expect(
      findContradiction({
        kind: 'number',
        checks: [
          { check: 'min', value: 5 },
          { check: 'max', value: 5 },
        ],
      }),
    ).toBeUndefined();
  });
});

describe('unsatisfiable-schema issues', () => {
  const contradiction: SchemaNode = {
    kind: 'number',
    checks: [
      { check: 'min', value: 10 },
      { check: 'max', value: 5 },
    ],
  };

  it('reports where the contradiction is', () => {
    const definition = createDefinition({
      kind: 'object',
      properties: [{ key: 'size', schema: contradiction }],
    });

    expect(getContradictions(definition)).toEqual([
      {
        code: 'unsatisfiable-schema',
        severity: 'error',
        message:
          'No value can pass both "Must be at least 10" and "Must be at most 5"',
        nodeId: 'field',
        path: 'schema',
        schemaPath: ['size'],
      },
    ]);
  });

  it('counts a required field as non-empty', () => {
    const schema: SchemaNode = {
      kind: 'string',
      checks: [{ check: 'maxLength', value: 0 }],
    };

    expect(getContradictions(createDefinition(schema))).toEqual([]);
    expect(
      getContradictions(createDefinition(schema, { isRequired: true })),
    ).toHaveLength(1);
  });

  it('ignores steps the builder does not validate', () => {
    const definition = createDefinition(contradiction);

    definition.steps[0]!.validation = { kind: 'none' };

    expect(getContradictions(definition)).toEqual([]);
  });
});

describe('builtin messages', () => {
  it('reports every failing pattern', () => {
    const definition = createDefinition({
      kind: 'string',
      checks: [
        { check: 'pattern', value: '[A-Z]', message: 'Add a capital' },
        { check: 'pattern', value: '[0-9]', message: 'Add a number' },
      ],
    });

    expect(getMessages(definition, 'abc')).toEqual([
      'Add a capital',
      'Add a number',
    ]);
  });

  it('reports only the first failing minimum', () => {
    const definition = createDefinition(
      { kind: 'string', checks: [{ check: 'minLength', value: 5 }] },
      { isRequired: true },
    );

    expect(getMessages(definition, '')).toEqual(['Required']);
    expect(getMessages(definition, 'abc')).toEqual([
      'Must have at least 5 characters',
    ]);
    expect(getMessages(definition, 'abcde')).toEqual([]);
  });
});
