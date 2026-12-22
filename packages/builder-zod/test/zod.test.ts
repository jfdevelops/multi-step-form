import { describe, expect, it } from 'vitest';
import { createFormBuilder, createRegistry, generateCode, resolveStepSchema } from '@jfdevelops/multi-step-form-builder-core';
import { conformanceStep, describeConformance } from '../../builder-core/test/conformance';
import { zodAdapter } from '../src';

describeConformance(zodAdapter);

describe('zodAdapter', () => {
  it('writes readable zod code', () => {
    const registry = createRegistry({ validators: [zodAdapter] });
    const builder = createFormBuilder({ registry });

    builder.settings.update({ validator: 'zod' });
    builder.fields.add({ type: 'string.email', key: 'email', isRequired: true });
    builder.fields.add({ type: 'number', key: 'age' });

    const code = generateCode(builder.toJSON(), { registry });

    expect(code.source).toContain("import { z } from 'zod';");
    expect(code.source).toContain('const emailPattern = ');
    expect(code.steps[0]!.validator!.code).toBe(
      'z.object({\n  email: z.string("Required").min(1, "Required").regex(emailPattern, "Must be a valid email address"),\n  age: z.number().optional(),\n})',
    );
  });

  it('validates a discriminated union against the option its value chose', () => {
    const step = resolveStepSchema(conformanceStep, { validator: 'zod' })!;
    const shape = step.fields.filter((field) => field.key === 'shape');
    const spec = { fields: shape, refinements: [] };
    const result = zodAdapter.compile(spec)['~standard'].validate({
      shape: { kind: 'circle', radius: 0 },
    });

    if (result instanceof Promise) {
      throw new Error('Validators must be synchronous');
    }

    const issues = result.issues?.map(({ message, path }) => ({
      message,
      path: path?.map((segment) =>
        typeof segment === 'object' ? segment.key : segment,
      ),
    }));

    expect(issues).toEqual([
      { message: 'Must be at least 1', path: ['shape', 'radius'] },
    ]);
    expect(zodAdapter.emit(spec).code).toContain('z.discriminatedUnion(');
  });
});
