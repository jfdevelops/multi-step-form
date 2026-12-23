import { afterEach, describe, expect, expectTypeOf, it, vi } from 'vitest';
import { defineMultiStepForm, type MultiStepFormEvent } from '../src';

function createDefinition() {
  return defineMultiStepForm({
    instances: ['client', 'admin'],
    steps: {
      step1: {
        title: 'Contact',
        fields: { email: { defaultValue: '' }, name: { defaultValue: '' } },
      },
      step2: { title: 'Notes', fields: { note: { defaultValue: '' } } },
    },
  });
}

afterEach(() => {
  vi.restoreAllMocks();
});

describe('onEvent', () => {
  it('reports updates and resets without field values', () => {
    const events: MultiStepFormEvent[] = [];
    const form = createDefinition().configure({
      onEvent: (event) => {
        expectTypeOf(event.instance).toEqualTypeOf<'client' | 'admin'>();
        expectTypeOf(event.step).toEqualTypeOf<'step1' | 'step2'>();
        events.push(event);
      },
    })({ instance: 'client' });
    const { step1 } = form.stepSchema.value;

    step1.update({
      fields: ['fields.email.defaultValue'],
      updater: 'a@example.com',
    });
    step1.update({
      fields: { fields: { name: { defaultValue: true } } },
      updater: { fields: { name: { defaultValue: 'Ada' } } } as never,
      silentErrors: true,
    });
    step1.reset({ fields: ['fields.email.defaultValue'] });
    form.stepSchema.value.step2.reset();

    const base = { instance: 'client', step: 'step1' };

    expect(events).toEqual([
      { ...base, type: 'step.updated', fields: ['fields.email.defaultValue'] },
      { ...base, type: 'step.updated', fields: ['fields.name.defaultValue'] },
      { ...base, type: 'step.reset', fields: ['fields.email.defaultValue'] },
      { ...base, type: 'step.reset', step: 'step2', fields: 'all' },
    ]);
  });

  it('reports whole-step updates after the new value is available', () => {
    const seen: unknown[] = [];
    const form = createDefinition().configure({
      onEvent: ({ fields }) => {
        seen.push([
          fields,
          form.stepSchema.value.step2.fields.note.defaultValue,
        ]);
      },
    })({ instance: 'admin' });

    form.stepSchema.value.step2.update({
      updater: ({ ctx }) => ({
        ...ctx.step2,
        fields: {
          note: { ...ctx.step2.fields.note, defaultValue: 'Call first' },
        },
      }),
    });

    expect(seen).toEqual([['all', 'Call first']]);
  });

  it('does not report an update skipped by its conditions', () => {
    const onEvent = vi.fn();
    const form = createDefinition().configure({ onEvent })({
      instance: 'client',
    });
    const result = form.stepSchema.value.step1.createUpdate({
      fields: ['fields.email.defaultValue'],
      conditions: [() => false],
      updater: () => 'a@example.com',
    });

    expect(result.executed).toBe(false);
    expect(form.stepSchema.value.step1.fields.email.defaultValue).toBe('');
    expect(onEvent).not.toHaveBeenCalled();
  });

  it('keeps reporting after withOverrides', () => {
    const onEvent = vi.fn();
    const form = createDefinition()
      .configure({ onEvent })({ instance: 'client' })
      .withOverrides({});

    form.stepSchema.value.step1.reset();

    expect(onEvent).toHaveBeenCalledTimes(1);
  });

  it('keeps the update when the handler throws', () => {
    const error = vi.spyOn(console, 'error').mockImplementation(() => {});
    const form = createDefinition().configure({
      onEvent: () => {
        throw new Error('Analytics unavailable');
      },
    })({ instance: 'client' });

    form.stepSchema.value.step1.update({
      fields: ['fields.email.defaultValue'],
      updater: 'a@example.com',
    });

    expect(form.stepSchema.value.step1.fields.email.defaultValue).toBe(
      'a@example.com',
    );
    expect(error).toHaveBeenCalledTimes(1);
  });
});
