import { describe, expect, it } from 'vitest';
import { defineMultiStepForm } from '../../src';
import { createMockStorage } from '../utils/create-mock-storage';

const KEY = 'trip';

function saveOriginalForm(store: Storage) {
  const form = defineMultiStepForm({
    steps: {
      step1: {
        title: 'Trip',
        fields: {
          name: { defaultValue: '', label: 'Name' },
          removed: { defaultValue: 'gone' },
        },
        state: {
          selectedTime: { value: '' },
          removedState: { value: 'gone' },
        },
      },
      step2: {
        title: 'Removed step',
        fields: { note: { defaultValue: '' } },
      },
    },
  }).configure({ storage: { key: KEY, store } })();

  form.stepSchema.value.step1.update({
    fields: ['fields.name.defaultValue'],
    updater: 'Taylor',
  });
  form.stepSchema.value.step1.update({
    fields: ['state.selectedTime.value'],
    updater: '09:00',
  });
}

function createChangedForm(store: Storage) {
  return defineMultiStepForm({
    steps: {
      step1: {
        title: 'Your trip',
        fields: {
          name: { defaultValue: '', label: 'Full name' },
          added: { defaultValue: 'new' },
        },
        state: {
          selectedTime: { value: '' },
          addedState: { value: 'fresh' },
        },
      },
      step3: {
        title: 'Payment',
        fields: { card: { defaultValue: '' } },
      },
    },
  }).configure({ storage: { key: KEY, store } })();
}

describe('loading storage saved by an earlier definition', () => {
  it('includes steps added since the values were saved', () => {
    const store = createMockStorage();

    saveOriginalForm(store);

    const form = createChangedForm(store);

    expect(Object.keys(form.stepSchema.value)).toEqual(['step1', 'step3']);
    expect(form.stepSchema.value.step3.title).toBe('Payment');

    form.stepSchema.value.step3.update({
      fields: ['fields.card.defaultValue'],
      updater: '4242',
    });

    expect(form.stepSchema.value.step3.fields.card.defaultValue).toBe('4242');
  });

  it('restores answers and state while taking everything else from the definition', () => {
    const store = createMockStorage();

    saveOriginalForm(store);

    const { step1 } = createChangedForm(store).stepSchema.value;

    expect(step1.title).toBe('Your trip');
    expect(Object.keys(step1.fields)).toEqual(['name', 'added']);
    expect(step1.fields.name.defaultValue).toBe('Taylor');
    expect(step1.fields.name.label).toBe('Full name');
    expect(step1.fields.added.defaultValue).toBe('new');
    expect(Object.keys(step1.state)).toEqual(['selectedTime', 'addedState']);
    expect(step1.state.selectedTime.value).toBe('09:00');
    expect(step1.state.addedState.value).toBe('fresh');
  });

  it('keeps saved state when a lazy step loads', async () => {
    const store = createMockStorage();
    const definition = defineMultiStepForm({
      steps: {
        step1: async () => ({
          title: 'Trip',
          fields: { date: { defaultValue: '' } },
          state: { selectedTime: { select: 'date' as const, value: '' } },
        }),
      },
    });
    const options = { storage: { key: KEY, store } };
    const first = definition.configure(options)();

    await first.stepSchema.resolveStep('step1');
    first.stepSchema.value.step1.update({
      fields: ['fields.date.defaultValue'],
      updater: '2026-10-01',
    });
    first.stepSchema.value.step1.update({
      fields: ['state.selectedTime.value'],
      updater: '09:00',
    });

    const second = definition.configure(options)();

    await second.stepSchema.resolveStep('step1');

    expect(second.stepSchema.value.step1.state.selectedTime.value).toBe('09:00');
    expect(
      JSON.parse(store.getItem(KEY)!).step1.state.selectedTime.value,
    ).toBe('09:00');
  });

  it.each(['5', '"text"', '[]', '{"step1":null}', '{"step1":{"fields":null}}', '{"step1":{"fields":{},"state":{"selectedTime":"09:00"}}}', ''])(
    'ignores saved JSON that is not form data: %s',
    (saved) => {
      const store = createMockStorage();

      store.setItem(KEY, saved);

      const { step1, step3 } = createChangedForm(store).stepSchema.value;

      expect(step1.fields.name.defaultValue).toBe('');
      expect(step3.fields.card.defaultValue).toBe('');
    },
  );
});
