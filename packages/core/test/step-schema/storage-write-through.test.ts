import { describe, expect, it } from 'vitest';
import { defineMultiStepForm } from '../../src';

function createMemoryStorage() {
  const values = new Map<string, string>();
  let reads = 0;
  const store: Storage = {
    get length() {
      return values.size;
    },
    clear: () => values.clear(),
    getItem: (key) => {
      reads++;

      return values.get(key) ?? null;
    },
    key: (index) => [...values.keys()][index] ?? null,
    removeItem: (key) => values.delete(key),
    setItem: (key, value) => values.set(key, value),
  };

  return { getReads: () => reads, store, values };
}

function createForm(store: Storage) {
  return defineMultiStepForm({
    steps: {
      step1: {
        title: 'Trip',
        fields: {
          name: { defaultValue: '' },
          range: { defaultValue: { from: new Date(0) } },
          attachment: { defaultValue: new Blob(['x']) },
        },
      },
    },
  }).configure({ storage: { key: 'trip', store } })();
}

describe('storage after an update', () => {
  it('keeps values JSON cannot represent in live state', () => {
    const { store } = createMemoryStorage();
    const form = createForm(store);
    const { attachment, range } = form.stepSchema.value.step1.fields;

    form.stepSchema.value.step1.update({
      fields: ['fields.name.defaultValue'],
      updater: 'Taylor',
    });

    const { fields } = form.stepSchema.value.step1;

    expect(fields.name.defaultValue).toBe('Taylor');
    expect(fields.range.defaultValue).toBe(range.defaultValue);
    expect(fields.attachment.defaultValue).toBe(attachment.defaultValue);
  });

  it('writes the update without reading it back', () => {
    const { getReads, store, values } = createMemoryStorage();
    const form = createForm(store);
    const readsBeforeUpdate = getReads();

    form.stepSchema.value.step1.update({
      fields: ['fields.name.defaultValue'],
      updater: 'Taylor',
    });

    expect(getReads()).toBe(readsBeforeUpdate);
    expect(
      JSON.parse(values.get('trip')!).step1.fields.name.defaultValue,
    ).toBe('Taylor');
  });

  it('hydrates a new instance and explicit syncs from storage', () => {
    const { store, values } = createMemoryStorage();

    createForm(store).stepSchema.value.step1.update({
      fields: ['fields.name.defaultValue'],
      updater: 'Taylor',
    });

    const form = createForm(store);

    expect(form.stepSchema.value.step1.fields.name.defaultValue).toBe('Taylor');

    const saved = JSON.parse(values.get('trip')!);
    saved.step1.fields.name.defaultValue = 'Morgan';
    values.set('trip', JSON.stringify(saved));
    form.stepSchema.sync();

    expect(form.stepSchema.value.step1.fields.name.defaultValue).toBe('Morgan');
  });
});
