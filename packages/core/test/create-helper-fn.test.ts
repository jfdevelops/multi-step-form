import { type } from 'arktype';
import { describe, expect, it } from 'vitest';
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
  });
});
