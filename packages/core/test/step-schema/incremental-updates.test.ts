import { beforeEach, describe, expect, it, vi } from 'vitest';
import { defineMultiStepForm, MultiStepFormSchema } from '../../src';
import type { StandardSchemaValidator } from '../../src/utils/validator';

const validateFirst = vi.fn((value: unknown) => ({
  value: value as { name: string },
}));
const validateSecond = vi.fn((value: unknown) => ({
  value: value as { email: string },
}));

function createValidator<value>(
  validate: (value: unknown) => { value: value },
): StandardSchemaValidator<value> {
  return { '~standard': { version: 1, vendor: 'test', validate } };
}

function createForm() {
  return defineMultiStepForm({
    steps: {
      step1: {
        title: 'First',
        fields: { name: { defaultValue: '' } },
        validateFields: createValidator(validateFirst),
      },
      step2: {
        title: 'Second',
        fields: { email: { defaultValue: '' } },
        validateFields: createValidator(validateSecond),
      },
      step3: {
        title: 'Third',
        fields: { size: { defaultValue: 'small' } },
        state: {
          upper: {
            select: 'size',
            value: (size: string) => size.toUpperCase(),
          },
        },
      },
    },
  }).configure()();
}

describe('incremental step updates', () => {
  beforeEach(() => {
    validateFirst.mockClear();
    validateSecond.mockClear();
  });

  it('validates each step once per instantiation', () => {
    const form = createForm();

    // The definition and the configured instance each hold their own fields.
    expect(validateFirst).toHaveBeenCalledTimes(2);
    expect(validateSecond).toHaveBeenCalledTimes(2);
    expect(form.stepSchema.value.step1.isComplete).toBe(true);
  });

  it('validates only the step that changed', () => {
    const form = createForm();

    validateFirst.mockClear();
    validateSecond.mockClear();
    form.stepSchema.value.step1.update({
      fields: ['fields.name.defaultValue'],
      updater: 'Taylor',
    });

    expect(validateFirst).toHaveBeenCalledTimes(1);
    expect(validateFirst).toHaveBeenLastCalledWith({ name: 'Taylor' });
    expect(validateSecond).not.toHaveBeenCalled();
  });

  it('runs an "isComplete" predicate only when its own step changes', () => {
    let termsAccepted = false;
    const isComplete = vi.fn(() => termsAccepted);
    const form = defineMultiStepForm({
      steps: {
        step1: { title: 'First', fields: { name: { defaultValue: '' } } },
        step2: {
          title: 'Second',
          fields: { note: { defaultValue: '' } },
          isComplete,
        },
      },
    }).configure()();

    isComplete.mockClear();
    termsAccepted = true;
    form.stepSchema.value.step1.update({
      fields: ['fields.name.defaultValue'],
      updater: 'Taylor',
    });

    // The predicate reads outside its own values, so another step's update can't refresh it.
    expect(isComplete).not.toHaveBeenCalled();
    expect(form.stepSchema.value.step2.isComplete).toBe(false);

    form.stepSchema.value.step2.update({
      fields: ['fields.note.defaultValue'],
      updater: 'Done',
    });

    expect(isComplete).toHaveBeenCalledTimes(1);
    expect(isComplete).toHaveBeenLastCalledWith({ note: 'Done' });
    expect(form.stepSchema.value.step2.isComplete).toBe(true);
  });

  it('validates only the step that was reset', () => {
    const form = createForm();

    form.stepSchema.value.step1.update({
      fields: ['fields.name.defaultValue'],
      updater: 'Taylor',
    });
    validateSecond.mockClear();
    form.stepSchema.value.step1.reset();

    expect(form.stepSchema.value.step1.fields.name.defaultValue).toBe('');
    expect(validateSecond).not.toHaveBeenCalled();
  });

  it('keeps the identity of steps that did not change', () => {
    const form = createForm();
    const { step1, step2, step3 } = form.stepSchema.value;

    step1.update({ fields: ['fields.name.defaultValue'], updater: 'Taylor' });

    expect(form.stepSchema.value.step1).not.toBe(step1);
    expect(form.stepSchema.value.step2).toBe(step2);
    expect(form.stepSchema.value.step3).toBe(step3);
  });

  it('keeps step functions stable while they act on the latest value', () => {
    const form = createForm();
    const { step1 } = form.stepSchema.value;

    step1.update({ fields: ['fields.name.defaultValue'], updater: 'Taylor' });

    expect(form.stepSchema.value.step1.update).toBe(step1.update);
    expect(form.stepSchema.value.step1.createUpdate).toBe(step1.createUpdate);

    step1.createUpdate({
      fields: ['fields.name.defaultValue'],
      updater: ({ current }) => `${current}!`,
    });

    expect(form.stepSchema.value.step1.fields.name.defaultValue).toBe(
      'Taylor!',
    );
  });

  it('restores a draft holding a step the form no longer declares', () => {
    const removedStep = { title: 'Removed', fields: {} };
    const store = {
      getItem: () => JSON.stringify({ step9: removedStep }),
      setItem: () => {},
    } as unknown as Storage;

    expect(
      () =>
        new MultiStepFormSchema({
          steps: {
            step1: { title: 'First', fields: { name: { defaultValue: '' } } },
          },
          storage: { key: 'draft', store },
        }),
    ).not.toThrow();
  });

  it('recomputes derived state when its own step changes', () => {
    const form = createForm();

    form.stepSchema.value.step3.update({
      fields: ['fields.size.defaultValue'],
      updater: 'large',
    });

    expect(form.stepSchema.value.step3.state.upper.value).toBe('LARGE');
  });
});
