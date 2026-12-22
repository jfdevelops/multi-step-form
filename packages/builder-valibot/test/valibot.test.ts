import { describe, expect, it } from 'vitest';
import { createFormBuilder, createRegistry, generateCode, resolveStepSchema } from '@jfdevelops/multi-step-form-builder-core';
import { conformanceStep, describeConformance } from '../../builder-core/test/conformance';
import { valibotAdapter } from '../src';

describeConformance(valibotAdapter);

describe('valibotAdapter', () => {
  it('can be chosen as the form library', () => {
    const registry = createRegistry({ validators: [valibotAdapter] });
    const builder = createFormBuilder({ registry });

    builder.settings.update({ validator: 'valibot' });
    builder.fields.add({ type: 'string.email', key: 'email', isRequired: true });

    const code = generateCode(builder.toJSON(), { registry });

    expect(builder.getSnapshot().issues).toEqual([]);
    expect(code.packages).toContain('valibot');
    expect(code.steps[0]!.library).toBe('valibot');
  });

  it('validates a discriminated union against the option its value chose', () => {
    const step = resolveStepSchema(conformanceStep, { validator: 'valibot' })!;
    const shape = step.fields.filter((field) => field.key === 'shape');
    const spec = { fields: shape, refinements: [] };
    const result = valibotAdapter.compile(spec)['~standard'].validate({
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
    expect(valibotAdapter.emit(spec).code).toContain('v.variant(');
  });
});
