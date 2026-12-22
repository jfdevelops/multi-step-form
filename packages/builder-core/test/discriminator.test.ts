import { describe, expect, it } from 'vitest';
import {
  createSchemaValidator,
  findDiscriminator,
  type SchemaNode,
  type SchemaNodeOf,
} from '../src';

function createOption(kind: SchemaNode, key: string): SchemaNodeOf<'object'> {
  return {
    kind: 'object',
    properties: [
      { key: 'id', schema: { kind: 'string' } },
      { key: 'kind', schema: kind },
      { key, schema: { kind: 'number', checks: [{ check: 'min', value: 1 }] } },
    ],
  };
}

const circle = createOption({ kind: 'literal', value: 'circle' }, 'radius');
const box = createOption({ kind: 'enum', values: ['square', 'cube'] }, 'side');

function validate(schema: SchemaNode, value: unknown) {
  const result = createSchemaValidator({
    fields: [{ key: 'shape', schema }],
    refinements: [],
  })['~standard'].validate({ shape: value });

  if (result instanceof Promise) {
    throw new Error('Validators must be synchronous');
  }

  return result.issues ?? [];
}

describe('findDiscriminator', () => {
  it('finds the property whose fixed values tell the options apart', () => {
    const discriminator = findDiscriminator({
      kind: 'union',
      options: [circle, box],
    });

    expect(discriminator?.key).toBe('kind');
    expect(discriminator?.options.get('circle')).toBe(circle);
    expect(discriminator?.options.get('square')).toBe(box);
    expect(discriminator?.options.get('cube')).toBe(box);
  });

  it.each<[string, SchemaNode[]]>([
    ['options share a value', [circle, createOption({ kind: 'enum', values: ['circle', 'oval'] }, 'side')]],
    ['an option leaves the property optional', [circle, createOption({ kind: 'literal', value: 'square', optional: true }, 'side')]],
    ['an option allows any text', [circle, createOption({ kind: 'string' }, 'side')]],
    ['an option is not an object', [circle, box, { kind: 'string' }]],
    ['an option is nullable', [circle, { ...box, nullable: true }]],
    ['there is one option', [circle]],
  ])('finds none when %s', (_name, options) => {
    expect(findDiscriminator({ kind: 'union', options })).toBeUndefined();
  });
});

describe('builtin discriminated unions', () => {
  const union: SchemaNode = { kind: 'union', options: [circle, box] };

  it('reports the issues of the option the value chose', () => {
    expect(validate(union, { id: 'a', kind: 'circle', radius: 0 })).toEqual([
      { message: 'Must be at least 1', path: ['shape', 'radius'] },
    ]);
    expect(validate(union, { id: 'a', kind: 'cube', side: 2 })).toEqual([]);
  });

  it('reports an unknown choice on the property that makes it', () => {
    expect(validate(union, { id: 'a', kind: 'line' })).toEqual([
      { message: 'Does not match any allowed shape', path: ['shape', 'kind'] },
    ]);
  });

  it('reports a value that is not an object on the union', () => {
    expect(validate(union, 'circle')).toEqual([
      { message: 'Does not match any allowed shape', path: ['shape'] },
    ]);
  });

  it('still accepts null and nothing when the union does', () => {
    expect(validate({ ...union, nullable: true }, null)).toEqual([]);
    expect(validate({ ...union, optional: true }, undefined)).toEqual([]);
  });
});
