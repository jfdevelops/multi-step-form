import type { ReactElement } from 'react';
import { act } from 'react';
import { createRoot } from 'react-dom/client';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { defineMultiStepForm } from '../src';

(
  globalThis as typeof globalThis & { IS_REACT_ACT_ENVIRONMENT?: boolean }
).IS_REACT_ACT_ENVIRONMENT = true;

async function renderText(ui: ReactElement) {
  const container = document.createElement('div');
  const root = createRoot(container);

  await act(async () => {
    root.render(ui);
  });

  const text = container.textContent;

  await act(async () => {
    root.unmount();
  });

  return text;
}

function createDefinition() {
  return defineMultiStepForm({
    steps: {
      step1: { title: 'Contact', fields: { email: { defaultValue: '' } } },
      step2: { title: 'Notes', fields: { note: { defaultValue: '' } } },
    },
  });
}

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe('logging', () => {
  it('renders ctxData that JSON cannot represent', async () => {
    const form = createDefinition().configure()();
    const Step = form.stepSchema.value.step1.createComponent({
      ctxData: () => ({ total: 5n }),
      render: ({ ctx }) => <p>{String(ctx.total)}</p>,
    });

    expect(await renderText(<Step />)).toBe('5');
  });

  it('warns once when storage is unavailable and debug is set', () => {
    vi.stubGlobal('window', { localStorage: undefined });
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});

    createDefinition().configure({
      storage: { key: 'contact', debug: true },
    })();

    expect(warn).toHaveBeenCalledTimes(1);
  });
});

describe('onEvent', () => {
  it('reports each change once through every rebuild', () => {
    const onEvent = vi.fn();
    const base = createDefinition().configure({ onEvent })();
    const overridden = base.withOverrides({});
    const withForm = overridden.withForm({ render: () => <form /> });
    const forms = [base, overridden, withForm, withForm.withContext()];

    for (const [index, form] of forms.entries()) {
      form.stepSchema.value.step1.update({
        fields: ['fields.email.defaultValue'],
        updater: `${index}@example.com`,
      } as never);

      expect(onEvent).toHaveBeenCalledTimes(index + 1);
      expect(onEvent).toHaveBeenLastCalledWith({
        type: 'step.updated',
        instance: 'default',
        step: 'step1',
        fields: ['fields.email.defaultValue'],
      });
    }
  });
});
