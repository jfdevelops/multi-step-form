/** A change to one step, before it is attributed to a form instance. */
export interface MultiStepFormStepEvent<TStep extends string = string> {
  /** What happened. More types may be added in minor releases. */
  type: 'step.updated' | 'step.reset';
  /** The step that changed. */
  step: TStep;
  /**
   * The targeted paths within the step, or `'all'` when the whole step was targeted.
   * Field values are never included.
   */
  fields: 'all' | readonly string[];
}

export interface MultiStepFormEvent<
  TInstance extends string = string,
  TStep extends string = string,
> extends MultiStepFormStepEvent<TStep> {
  /** The name of the instance that changed. */
  instance: TInstance;
}

export type MultiStepFormEventHandler<
  TInstance extends string = string,
  TStep extends string = string,
> = (event: MultiStepFormEvent<TInstance, TStep>) => void;

/**
 * Binds an event handler to one instance. A handler only observes the form, so an error it
 * throws is reported to the console instead of reaching the code that changed the step.
 *
 * @internal
 */
export function bindEventHandler<TInstance extends string, TStep extends string>(
  onEvent: MultiStepFormEventHandler<TInstance, TStep> | undefined,
  instance: TInstance,
) {
  if (!onEvent) {
    return undefined;
  }

  return (event: MultiStepFormStepEvent) => {
    try {
      onEvent({ ...event, step: event.step as TStep, instance });
    } catch (error) {
      console.error('[MultiStepForm] The "onEvent" handler threw an error.', error);
    }
  };
}
