import { afterEach, describe, expect, it, vi } from 'vitest';
import { defineMultiStepForm, InvalidStorageError } from '../src';
import { createMockStorage } from './utils/create-mock-storage';

function createDefinition() {
  return defineMultiStepForm({
    steps: {
      step1: { title: 'Contact', fields: { email: { defaultValue: '' } } },
    },
  });
}

function stubBlockedLocalStorage() {
  vi.stubGlobal('window', {
    get localStorage() {
      throw new DOMException('Access is denied', 'SecurityError');
    },
  });
}

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe('unavailable storage', () => {
  it.each([
    ['undefined', () => vi.stubGlobal('window', { localStorage: undefined })],
    ['null', () => vi.stubGlobal('window', { localStorage: null })],
    ['blocked', stubBlockedLocalStorage],
  ])('keeps answers in memory when localStorage is %s', (_, stubStorage) => {
    stubStorage();

    const form = createDefinition().configure({ storage: { key: 'contact' } })();

    form.stepSchema.value.step1.update({
      fields: ['fields.email.defaultValue'],
      updater: 'a@example.com',
    });

    expect(form.stepSchema.value.step1.fields.email.defaultValue).toBe(
      'a@example.com',
    );
    expect(form.storage.hasKey()).toBe(false);
    expect(form.storage.get()).toBeUndefined();
    expect(() => form.storage.remove()).not.toThrow();
  });

  it('throws for a blocked localStorage when throwWhenUndefined is set', () => {
    const definition = createDefinition();

    stubBlockedLocalStorage();

    expect(() =>
      definition.configure({
        storage: { key: 'contact', throwWhenUndefined: true },
      })(),
    ).toThrow(InvalidStorageError);
  });

  it('treats a store that refuses reads as empty unless throwWhenUndefined is set', () => {
    const definition = createDefinition();
    const store = createMockStorage();

    store.getItem = () => {
      throw new DOMException('Access is denied', 'SecurityError');
    };

    const form = definition.configure({ storage: { key: 'contact', store } })();

    expect(form.stepSchema.value.step1.fields.email.defaultValue).toBe('');
    expect(form.storage.hasKey()).toBe(false);
    expect(() =>
      definition.configure({
        storage: { key: 'contact', store, throwWhenUndefined: true },
      })(),
    ).toThrow(InvalidStorageError);
  });

  it('applies and announces an update that storage rejects, warning once', () => {
    const store = createMockStorage();
    const form = createDefinition().configure({
      storage: { key: 'contact', store },
    })();
    const listener = vi.fn();
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});

    store.setItem = () => {
      throw new DOMException('Storage is full', 'QuotaExceededError');
    };
    form.subscribe(listener);

    for (const email of ['a@example.com', 'b@example.com']) {
      form.stepSchema.value.step1.update({
        fields: ['fields.email.defaultValue'],
        updater: email,
      });
    }

    expect(form.stepSchema.value.step1.fields.email.defaultValue).toBe(
      'b@example.com',
    );
    expect(listener).toHaveBeenCalledTimes(2);
    expect(warn).toHaveBeenCalledTimes(1);
  });
});
