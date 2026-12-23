import { afterEach, describe, expect, it, vi } from 'vitest';
import { defineMultiStepForm } from '../src';
import { createMockStorage } from './utils/create-mock-storage';

interface Attachment {
  name: string;
  parent: unknown;
}

function createDefinition() {
  return defineMultiStepForm({
    instances: ['client', 'admin'],
    steps: {
      step1: {
        title: 'Files',
        fields: {
          attachment: {
            defaultValue: { name: '', parent: null } as Attachment,
          },
        },
      },
    },
  });
}

function createCircularAttachment() {
  const attachment: Attachment = { name: 'report', parent: null };

  attachment.parent = attachment;

  return attachment;
}

afterEach(() => {
  vi.restoreAllMocks();
});

describe('forms without persistence', () => {
  it.each([
    ['storage is omitted', {}],
    [
      'the instance is not allocated storage',
      { storage: { key: 'files', configure: { instances: ['client'] } } },
    ],
    [
      'the update gate is closed',
      { storage: { key: 'files' }, update: { updateStorage: false } },
    ],
  ] as const)('accepts a circular value when %s', (_, options) => {
    const listener = vi.fn();
    const form = createDefinition().configure(options)({ instance: 'admin' });
    const attachment = createCircularAttachment();

    form.subscribe(listener);
    form.stepSchema.value.step1.update({
      fields: ['fields.attachment.defaultValue'],
      updater: attachment as never,
    });

    expect(form.stepSchema.value.step1.fields.attachment.defaultValue.name).toBe(
      'report',
    );
    expect(listener).toHaveBeenCalledTimes(1);
  });

  it('does not serialize values on update', () => {
    const form = createDefinition().configure()({ instance: 'admin' });
    const stringify = vi.spyOn(JSON, 'stringify');

    form.stepSchema.value.step1.reset();

    expect(stringify).not.toHaveBeenCalled();
  });

  it('still writes a persisted form', () => {
    const store = createMockStorage();
    const form = createDefinition().configure({
      storage: { key: 'files', store },
    })({ instance: 'client' });

    form.stepSchema.value.step1.reset();

    expect(store.getItem('files')).toContain('attachment');
  });
});
