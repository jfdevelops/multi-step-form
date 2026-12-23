import type { ReactNode } from 'react';
import { act } from 'react';
import { createRoot } from 'react-dom/client';
import { expect, it } from 'vitest';
import { defineMultiStepForm } from '../../src';

(
  globalThis as typeof globalThis & { IS_REACT_ACT_ENVIRONMENT?: boolean }
).IS_REACT_ACT_ENVIRONMENT = true;

it('resets the targeted step from a step component', async () => {
  const { stepSchema } = defineMultiStepForm({
    steps: {
      step1: { title: 'Contact', fields: { name: { defaultValue: '' } } },
      step2: { title: 'Trip', fields: { city: { defaultValue: '' } } },
    },
  }).configure()();
  const getAnswers = () => [
    stepSchema.value.step1.fields.name.defaultValue,
    stepSchema.value.step2.fields.city.defaultValue,
  ];

  function fillAnswers() {
    stepSchema.value.step1.update({
      fields: ['fields.name.defaultValue'],
      updater: 'Taylor',
    });
    stepSchema.value.step2.update({
      fields: ['fields.city.defaultValue'],
      updater: 'Paris',
    });
  }

  const resets: Record<string, () => void> = {};
  const Step = stepSchema.value.step1.createComponent({
    render({ reset }): ReactNode {
      resets.own = () => reset();
      resets.named = () => reset.step2();
      resets.targeted = () => reset({ targetStep: 'step2' });

      return null;
    },
  });
  const root = createRoot(document.createElement('div'));

  await act(async () => root.render(<Step />));

  fillAnswers();
  resets.own();
  expect(getAnswers()).toEqual(['', 'Paris']);

  for (const name of ['named', 'targeted']) {
    fillAnswers();
    resets[name]();
    expect(getAnswers()).toEqual(['Taylor', '']);
  }

  await act(async () => root.unmount());
});
