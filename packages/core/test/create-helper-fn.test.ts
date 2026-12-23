import { type } from 'arktype';
import { describe, expect, expectTypeOf, it } from 'vitest';
import { defineMultiStepForm } from '../src';

function createForm() {
  return defineMultiStepForm({
    steps: {
      step1: { title: 'Contact', fields: { name: { defaultValue: '' } } },
      step2: { title: 'Trip', fields: { city: { defaultValue: 'Paris' } } },
    },
  }).configure()();
}

describe('createHelperFn tests', () => {
  describe('step specific', () => {
    it('updates the step with custom ctx', () => {
      const { stepSchema } = createForm();
      const setName = stepSchema.value.step1.createHelperFn(
        {
          validator: type('string'),
          ctxData: ({ ctx }) => ({ city: ctx.step2.fields.city.defaultValue }),
        },
        ({ ctx, data, update }) => {
          update.step1({
            fields: ['fields.name.defaultValue'],
            updater: `${data} from ${ctx.city}`,
          });
        },
      );

      setName({ data: 'Taylor' });

      expect(stepSchema.value.step1.fields.name.defaultValue).toBe(
        'Taylor from Paris',
      );
    });

    it('updates the step without custom ctx', () => {
      const { stepSchema } = createForm();
      const setName = stepSchema.value.step1.createHelperFn(({ update }) => {
        update.step1({
          fields: ['fields.name.defaultValue'],
          updater: 'Taylor',
        });
      });

      setName();

      expect(stepSchema.value.step1.fields.name.defaultValue).toBe('Taylor');
    });

    it('updates and resets steps other than its own', () => {
      const { stepSchema } = createForm();
      const { createHelperFn } = stepSchema.value.step1;
      const setCity = createHelperFn(({ update }) => {
        update.step2({
          fields: ['fields.city.defaultValue'],
          updater: 'Rome',
        });
      });
      const resetCity = createHelperFn(({ reset }) => {
        reset.step2({ fields: ['fields.city.defaultValue'] });
      });
      const resetCityByTarget = createHelperFn(({ reset }) => {
        reset({ targetStep: 'step2', fields: ['fields.city.defaultValue'] });
      });
      const getCity = () => stepSchema.value.step2.fields.city.defaultValue;

      setCity();
      expect(getCity()).toBe('Rome');
      resetCity();
      expect(getCity()).toBe('Paris');
      setCity();
      resetCityByTarget();
      expect(getCity()).toBe('Paris');
    });

    it('validates with a plain function and passes on what it returns', () => {
      const { stepSchema } = createForm();
      const setName = stepSchema.value.step1.createHelperFn(
        {
          validator: (value: string) => {
            if (typeof value !== 'string') {
              throw new TypeError('A string value must be used');
            }

            return value.trim();
          },
        },
        ({ data, update }) => {
          update.step1({
            fields: ['fields.name.defaultValue'],
            updater: data,
          });
        },
      );

      setName({ data: '  Taylor ' });

      expect(stepSchema.value.step1.fields.name.defaultValue).toBe('Taylor');
      expect(() => setName({ data: 5 as never })).toThrow(
        'A string value must be used',
      );
      expect(stepSchema.value.step1.fields.name.defaultValue).toBe('Taylor');
    });

    it('types the caller input separately from the validated output', () => {
      const { stepSchema } = createForm();
      const format = stepSchema.value.step1.createHelperFn(
        { validator: (value: number) => value.toFixed(1) },
        ({ data }) => {
          expectTypeOf(data).toEqualTypeOf<string>();

          return data;
        },
      );

      expectTypeOf(format).parameter(0).toEqualTypeOf<{ data: number }>();
      expect(format({ data: 2 })).toBe('2.0');
    });

    it('rejects an async validator function', () => {
      const { stepSchema } = createForm();
      const helper = stepSchema.value.step1.createHelperFn(
        { validator: async (value: string) => value },
        () => {},
      );

      expect(() => helper({ data: 'Taylor' })).toThrow('must be synchronous');
    });

    it('supplies ctxData to a helper without a validator', () => {
      const { stepSchema } = createForm();
      const readCity = stepSchema.createHelperFn(
        {
          stepData: ['step1'],
          ctxData: ({ ctx }) => ({ city: ctx.step2.fields.city.defaultValue }),
        },
        ({ ctx }) => ctx.city,
      );

      expect(readCity()).toBe('Paris');
    });

    it('notifies once per reset, keeping an update made by a subscriber', () => {
      const { stepSchema } = createForm();
      let hasUpdated = false;
      let notifications = 0;

      stepSchema.subscribe(() => {
        notifications++;

        if (!hasUpdated) {
          hasUpdated = true;
          stepSchema.value.step2.update({
            fields: ['fields.city.defaultValue'],
            updater: 'Rome',
          });
        }
      });
      stepSchema.value.step1.reset({ fields: ['fields.name.defaultValue'] });

      expect(stepSchema.value.step2.fields.city.defaultValue).toBe('Rome');
      expect(notifications).toBe(2);
    });

    it('passes on the output of a schema that transforms its input', () => {
      const { stepSchema } = createForm();
      const readName = stepSchema.value.step1.createHelperFn(
        { validator: type('string.trim') },
        ({ data }) => data,
      );

      expect(readName({ data: '  Taylor ' })).toBe('Taylor');
    });
  });

  it('completes a step with a validateFields function that throws when invalid', () => {
    const { stepSchema } = defineMultiStepForm({
      steps: {
        step1: {
          title: 'Contact',
          fields: { name: { defaultValue: '' } },
          validateFields: (values: Record<string, unknown>) => {
            if (!values.name) {
              throw new Error('Enter a name');
            }

            return values;
          },
        },
      },
    }).configure()();

    expect(stepSchema.value.step1.isComplete).toBe(false);

    stepSchema.value.step1.update({
      fields: ['fields.name.defaultValue'],
      updater: 'Taylor',
    });

    expect(stepSchema.value.step1.isComplete).toBe(true);
  });

  it.each([
    ['resolves', async () => true],
    ['rejects', async () => Promise.reject(new Error('Invalid'))],
  ])('keeps a step incomplete when an async validateFields %s', (_, validateFields) => {
    const { stepSchema } = defineMultiStepForm({
      steps: {
        step1: {
          title: 'Contact',
          fields: { name: { defaultValue: '' } },
          validateFields,
        },
      },
    }).configure()();

    expect(stepSchema.value.step1.isComplete).toBe(false);
  });
});
