import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  defineMultiStepForm,
  MultiStepFormLogger,
  MultiStepFormSchema,
} from '../src';

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe('debug logging', () => {
  it.each([false, true])(
    'updates a field to a BigInt when debug is %s',
    (debug) => {
      vi.spyOn(console, 'info').mockImplementation(() => {});
      // Without a store or `window` nothing is persisted, so only logging could serialize.
      const { stepSchema } = new MultiStepFormSchema({
        steps: {
          step1: { title: 'Order', fields: { total: { defaultValue: 0n } } },
        },
      });

      stepSchema.value.step1.update({
        fields: ['fields.total.defaultValue'],
        updater: 1n as never,
        debug,
      });

      expect(stepSchema.value.step1.fields.total.defaultValue).toBe(1n);
    },
  );

  it('describes a message that cannot be created', () => {
    const info = vi.spyOn(console, 'info').mockImplementation(() => {});

    new MultiStepFormLogger({ debug: true }).info(() => JSON.stringify(1n));

    expect(info).toHaveBeenCalledWith(
      expect.stringContaining('Unable to create the log message: TypeError'),
    );
  });

  it('only creates a lazy message when debugging', () => {
    const message = vi.fn(() => 'created');
    const info = vi.spyOn(console, 'info').mockImplementation(() => {});

    new MultiStepFormLogger().info(message);
    expect(message).not.toHaveBeenCalled();

    new MultiStepFormLogger({ debug: true }).info(message);
    expect(info).toHaveBeenCalledWith('MultiStepFormSchema [INFO] created');
  });

  it.each([
    ['append', '[MultiStepFormSchema]-[Order] [INFO] saved'],
    ['prepend', '[Order]-[MultiStepFormSchema] [INFO] saved'],
  ] as const)('uses a default delimiter to %s a prefix', (action, expected) => {
    const info = vi.spyOn(console, 'info').mockImplementation(() => {});

    new MultiStepFormLogger({ debug: true }).info('saved', {
      prefix: { action, value: 'Order' },
    });

    expect(info).toHaveBeenCalledWith(expected);
  });

  it.each([
    [undefined, 0],
    [true, 1],
  ])('warns about missing storage when debug is %s', (debug, calls) => {
    vi.stubGlobal('window', undefined);
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});

    defineMultiStepForm({
      steps: { step1: { title: 'Order', fields: { id: { defaultValue: '' } } } },
    }).configure({ storage: { key: 'order', debug } })();

    expect(warn).toHaveBeenCalledTimes(calls);
  });
});
