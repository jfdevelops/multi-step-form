import type { ComponentPropsWithRef, ReactElement, ReactNode } from 'react';
import { act, useState } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, describe, expect, expectTypeOf, it } from 'vitest';
import { defineMultiStepForm } from '../../src';

(
  globalThis as typeof globalThis & { IS_REACT_ACT_ENVIRONMENT?: boolean }
).IS_REACT_ACT_ENVIRONMENT = true;

const mountedRoots: Array<{ container: HTMLDivElement; root: Root }> = [];

afterEach(async () => {
  for (const { container, root } of mountedRoots.splice(0)) {
    await act(async () => {
      root.unmount();
    });
    container.remove();
  }
});

async function renderText(ui: ReactElement) {
  const container = document.createElement('div');
  const root = createRoot(container);

  mountedRoots.push({ container, root });
  await act(async () => {
    root.render(ui);
  });

  return container.textContent;
}

function createFactory() {
  return defineMultiStepForm({
    steps: {
      step1: { title: 'Contact', fields: { name: { defaultValue: 'Taylor' } } },
      step2: { title: 'Trip', fields: { city: { defaultValue: 'Paris' } } },
    },
  }).configure();
}

describe('Render as an alias of render', () => {
  it('renders step and instance components that call hooks and take props', async () => {
    const form = createFactory()();
    const Step = form.stepSchema.value.step1.createComponent({
      Render({ ctx }, props: { suffix: string }) {
        const [greeting] = useState('Hi');

        expectTypeOf(
          ctx.step1.fields.name.defaultValue,
        ).toEqualTypeOf<string>();

        return `${greeting} ${ctx.step1.fields.name.defaultValue}${props.suffix}`;
      },
    });
    const Single = form.createComponent({
      stepData: ['step2'],
      Render: ({ ctx }) => ctx.step2.fields.city.defaultValue,
    });
    const All = form.createComponent({
      stepData: 'all',
      Render: ({ ctx }) => `${ctx.step1.title} ${ctx.step2.title}`,
    });

    expectTypeOf(Step).parameter(0).toEqualTypeOf<{ suffix: string }>();
    expect(await renderText(<Step suffix="!" />)).toBe('Hi Taylor!');
    expect(await renderText(<Single />)).toBe('Paris');
    expect(await renderText(<All />)).toBe('Contact Trip');
  });

  it('renders the form passed to withForm and infers its props', async () => {
    const form = createFactory()().withForm({
      Render(
        { id },
        props: ComponentPropsWithRef<'form'> & {
          heading: string;
          children?: ReactNode;
        },
      ) {
        const { heading, children, ...formProps } = props;

        return (
          <form id={id} {...formProps}>
            {heading}: {children}
          </form>
        );
      },
    });
    const Step = form.stepSchema.value.step1.createComponent({
      Render: ({ Form }) => <Form heading="Contact">details</Form>,
    });
    const Invalid = form.stepSchema.value.step1.createComponent({
      // @ts-expect-error The form requires a heading.
      Render: ({ Form }) => <Form>details</Form>,
    });

    expect(Invalid).toBeTypeOf('function');
    expect(await renderText(<Step />)).toBe('Contact: details');
  });

  it('renders field components for a step and for a factory', async () => {
    const createForm = createFactory();
    const form = createForm();
    const Name = form.stepSchema.value.step1.createComponent.forField({
      field: 'name',
      Render: (field) => field.defaultValue,
    });
    const City = createForm.createComponent.forField({
      step: 'step2',
      Render: (field) => field.defaultValue,
    });

    expect(await renderText(<Name />)).toBe('Taylor');
    expect(await renderText(<City field="city" instance={form} />)).toBe(
      'Paris',
    );
  });

  it('runs hooks made with createHook', async () => {
    const form = createFactory()();
    const useName = form.stepSchema.value.step1.createHook({
      function: 'update',
      Render: ({ ctx }) => ctx.step1.fields.name.defaultValue,
    });

    function Name() {
      return useName();
    }

    expect(await renderText(<Name />)).toBe('Taylor');
  });

  it('rejects a configuration that has neither or both', () => {
    const { createComponent } = createFactory()().stepSchema.value.step1;

    // @ts-expect-error A render callback is required.
    expect(() => createComponent({})).toThrow('"render"');

    function checkTypes() {
      // @ts-expect-error Only one of the names can be used.
      createComponent({ render: () => null, Render: () => null });
    }

    expect(checkTypes).toBeTypeOf('function');
  });
});
