import { describe, expect, it } from 'vitest';
import { defineMultiStepForm } from '../../src';

function createStepSchema() {
  return defineMultiStepForm({
    steps: {
      step1: {
        title: 'Contact',
        fields: {
          name: { defaultValue: '', label: 'Name' },
          age: { defaultValue: 1 },
        },
      },
    },
  }).configure()().stepSchema;
}

describe('updater return types', () => {
  it('keeps a returned literal without "as const"', () => {
    const stepSchema = createStepSchema();

    stepSchema.update({
      targetStep: 'step1',
      fields: { nameTransformCasing: true },
      updater() {
        return 'camel';
      },
    });
    expect(stepSchema.value.step1.nameTransformCasing).toBe('camel');

    stepSchema.update({
      targetStep: 'step1',
      fields: ['nameTransformCasing'],
      updater: (_input) => 'snake',
    });
    expect(stepSchema.value.step1.nameTransformCasing).toBe('snake');
  });

  it('accepts new text for a configured label alongside other nested properties', () => {
    const stepSchema = createStepSchema();

    stepSchema.value.step1.update({
      fields: { fields: { name: { defaultValue: true, label: true } } },
      updater: () => ({
        fields: { name: { defaultValue: 'Taylor', label: 'Full name' } },
      }),
    });

    const { name } = stepSchema.value.step1.fields;

    expect(name.defaultValue).toBe('Taylor');
    expect(name.label).toBe('Full name');
  });

  it('still rejects values of the wrong type', () => {
    const stepSchema = createStepSchema();

    function checkTypes() {
      stepSchema.update({
        targetStep: 'step1',
        fields: ['nameTransformCasing'],
        // @ts-expect-error Not a casing.
        updater: () => 'unknown-casing',
      });
      stepSchema.update({
        targetStep: 'step1',
        fields: ['fields.age.defaultValue'],
        // @ts-expect-error The field holds a number.
        updater: () => 'text',
      });
      stepSchema.value.step1.update({
        fields: ['fields.name.label'],
        // @ts-expect-error A label is text.
        updater: () => 5,
      });
    }

    expect(checkTypes).toBeTypeOf('function');
  });
});
