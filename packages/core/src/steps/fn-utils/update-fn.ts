import type { path } from '@/utils/path';
import type {
  DeepKeys,
  DeepPartial,
  Expand,
  objectHelpers,
  Relaxed,
  stripFunctions,
  Updater,
} from '@/utils/types';
import type { AnySteps, instantiateSteps, StepNumbers } from '../steps';
import type { HelperFn, HelperFnChosenSteps } from './helper-fn';

export namespace UpdateFn {
  export type chosenFields<TCurrentStep extends AnySteps> =
    | HelperFnChosenSteps.defaultStringOption
    | HelperFnChosenSteps.tupleNotation<DeepKeys<TCurrentStep>>
    | path.generateObjectConfig<TCurrentStep>;

  /** A label's type is its configured text, but an update can set any text. */
  type relaxedField<TField> = {
    [key in keyof TField]: key extends 'label' ? string : Relaxed<TField[key]>;
  };
  type relaxedStep<TCurrentStep extends AnySteps> = {
    [key in keyof TCurrentStep]: key extends 'fields'
      ? {
          [field in keyof TCurrentStep[key]]: relaxedField<
            TCurrentStep[key][field]
          >;
        }
      : Relaxed<TCurrentStep[key]>;
  };
  /**
   * Resolves to `never`, so it doesn't change what an updater may return. While `TFields` is
   * still being inferred its constraint is `string`, which stops TypeScript from widening a
   * returned literal such as `'camel'` to `string`.
   */
  type preserveLiteral<TFields> = {
    resolved: never;
    pending: string;
  }[[TFields] extends [never] ? 'pending' : 'resolved'];

  type resolveAllPropertyPath<
    TCurrentStep extends AnySteps,
    TField extends chosenFields<TCurrentStep>
  > = TField extends HelperFnChosenSteps.defaultStringOption
    ? relaxedStep<TCurrentStep>
    : never;
  type resolveTuplePropertyPath<
    TCurrentStep extends AnySteps,
    TField extends chosenFields<TCurrentStep>,
    TDeepKeys extends DeepKeys<TCurrentStep> = DeepKeys<TCurrentStep>
  > = TField extends HelperFnChosenSteps.tupleNotation<TDeepKeys>
    ? TField[number] extends DeepKeys<relaxedStep<TCurrentStep>>
      ? path.pickBy<relaxedStep<TCurrentStep>, TField[number]>
      : never
    : never;
  type resolveObjectPropertyPath<
    TCurrentStep extends AnySteps,
    TField extends chosenFields<TCurrentStep>,
    TDeepKeys extends DeepKeys<TCurrentStep> = DeepKeys<TCurrentStep>
  > = TField extends path.generateObjectConfig<TField>
    ? path.objectToPath<TField> extends TDeepKeys
      ? path.objectToPath<TField> extends DeepKeys<relaxedStep<TCurrentStep>>
        ? path.pickBy<relaxedStep<TCurrentStep>, path.objectToPath<TField>>
        : never
      : never
    : never;
  type resolvePathType<
    TCurrentStep extends AnySteps,
    TField extends chosenFields<TCurrentStep>
  > = TField extends HelperFnChosenSteps.defaultStringOption
    ? 'all'
    : TField extends Array<infer _>
    ? 'tuple'
    : objectHelpers.isObject<TField> extends true
    ? 'object'
    : never;
  type resolvePathMap<
    TCurrentStep extends AnySteps,
    TField extends chosenFields<TCurrentStep>
  > = {
    all: resolveAllPropertyPath<TCurrentStep, TField>;
    tuple: resolveTuplePropertyPath<TCurrentStep, TField>;
    object: resolveObjectPropertyPath<TCurrentStep, TField>;
  };
  export type resolvedStep<
    value extends instantiateSteps,
    targetStep extends StepNumbers<value>
  > = stripFunctions<value[targetStep]>;
  export type resolvedFieldValue<
    value extends instantiateSteps,
    targetStep extends StepNumbers<value>,
    field extends chosenFields<currentStep>,
    currentStep extends resolvedStep<value, targetStep> = resolvedStep<
      value,
      targetStep
    >,
    pathType extends resolvePathType<currentStep, field> = resolvePathType<
      currentStep,
      field
    >
  > = resolvePathMap<currentStep, field>[pathType];

  export type mode = {
    /**
     * Enables strict mode for the update operation.
     *
     * When enabled, you won't be able to add new keys to an object. If
     * you need to add new keys, set to `false`.
     * @default true
     */
    strict: boolean;
    /**
     * Enables partial mode for the update operation.
     *
     * When enabled, you will be required to return the whole object. If
     * you need to return a partial object, set to `false`.
     * @default false
     */
    partial: boolean;
  };
  export type additionalUpdaterData =
    | Record<string, unknown>
    | (() => Record<string, unknown>);
  export type inferAdditionalUpdaterData<T extends additionalUpdaterData> =
    T extends () => infer _ ? _ : T;
  export type resolvedUpdaterReturnType<
    T,
    TMode extends mode,
    TAdditionalCtx extends additionalUpdaterData
  > = TMode['strict'] extends true
    ? TMode['partial'] extends true
      ? DeepPartial<T>
      : T
    : TMode['partial'] extends true
    ? DeepPartial<T> & TAdditionalCtx
    : T & TAdditionalCtx;
  export interface DebugOptions {
    /**
     * Enables verbose debug logging for this update operation.
     * Set to `true` to output helpful information for troubleshooting.
     */
    debug?: boolean;
    /**
     * Controls whether console errors should be silenced.
     *
     * By default, errors will be silenced when `partial: true` OR `strict: false`.
     *
     */
    silentErrors?: boolean;
  }
  export interface BaseOptions<
    value extends instantiateSteps,
    targetStep extends StepNumbers<value>,
    fields extends chosenFields<currentStep>,
    currentStep extends resolvedStep<value, targetStep> = resolvedStep<
      value,
      targetStep
    >
  > extends DebugOptions {
    /**
     * The step to update.
     */
    targetStep: targetStep;
    /**
     * The specific fields to update.
     *
     * Omit this option or use `"all"` when the updater returns the full step
     * object (excluding helper functions). Use an array of paths, such as
     * `["fields.email.defaultValue"]`, or an object path config when patching
     * selected values. Step-specific update helpers are preferred for patches.
     * @default "all"
     */
    fields?: fields;
  }

  export interface ModeOptions<TMode extends mode> {
    /**
     * Enables verbose debug logging for this update operation.
     * Set to `true` to output helpful information for troubleshooting.
     */
    debug?: boolean;
    /**
     * Controls whether console errors should be silenced.
     *
     * By default, errors will be silenced when `partial: true` OR `strict: false`.
     *
     */
    silentErrors?: boolean;
    /**
     * Enables strict mode for the update operation.
     *
     * When enabled, you won't be able to add new keys to an object. If
     * you need to add new keys, set to `false`.
     * @default true
     */
    strict?: TMode['strict'];
    /**
     * Enables partial mode for the update operation.
     *
     * When enabled, you will be required to return the whole object. If
     * you need to return a partial object, set to `false`.
     * @default false
     */
    partial?: TMode['partial'];
  }

  export interface SharedOptions<
    value extends instantiateSteps,
    targetStep extends StepNumbers<value>,
    fields extends chosenFields<currentStep>,
    updateMode extends mode,
    currentStep extends resolvedStep<value, targetStep> = resolvedStep<
      value,
      targetStep
    >
  > extends BaseOptions<value, targetStep, fields, currentStep>,
      ModeOptions<updateMode> {}

  export interface StepSpecificUpdateOptions<
    value extends instantiateSteps,
    targetStep extends StepNumbers<value>,
    fields extends chosenFields<resolvedStep<value, targetStep>> = 'all',
    strict extends boolean = true,
    partial extends boolean = false,
    additionalCtx extends Record<string, unknown> = {},
    additionalUpdaterData extends Record<string, unknown> = {},
    updateMode extends mode = {
      strict: strict;
      partial: partial;
    }
  > extends Omit<
        SharedOptions<value, targetStep, fields, updateMode>,
        'targetStep'
      >,
      HelperFn.CtxDataSelector<value, [targetStep], additionalCtx> {
    updater: Updater<
      Expand<HelperFn.BaseInput<value, [targetStep], never, additionalCtx>>,
      resolvedUpdaterReturnType<
        resolvedFieldValue<
          value,
          targetStep,
          fields,
          resolvedStep<value, targetStep>
        >,
        updateMode,
        additionalUpdaterData
      > | preserveLiteral<fields>
    >;
  }

  export type options<
    value extends instantiateSteps,
    targetStep extends StepNumbers<value>,
    field extends chosenFields<TCurrentStep>,
    strict extends boolean,
    partial extends boolean,
    additionalCtx extends Record<string, unknown>,
    updaterData extends additionalUpdaterData,
    TCurrentStep extends resolvedStep<value, targetStep> = resolvedStep<
      value,
      targetStep
    >,
    TMode extends mode = {
      strict: strict;
      partial: partial;
    }
  > = SharedOptions<value, targetStep, field, TMode, TCurrentStep> &
    HelperFn.CtxDataSelector<value, [targetStep], additionalCtx> & {
      updater: Updater<
        Expand<HelperFn.BaseInput<value, [targetStep], never, additionalCtx>>,
        resolvedUpdaterReturnType<
          resolvedFieldValue<value, targetStep, field, TCurrentStep>,
          TMode,
          updaterData
        > | preserveLiteral<field>
      >;
    };
  export type general<value extends instantiateSteps> = <
    targetStep extends StepNumbers<value>,
    field extends chosenFields<resolvedStep<value, targetStep>> = 'all',
    strict extends boolean = true,
    partial extends boolean = false,
    additionalCtx extends Record<string, unknown> = {},
    additionalUpdaterData extends Record<string, unknown> = {}
  >(
    options: options<
      value,
      targetStep,
      field,
      strict,
      partial,
      additionalCtx,
      additionalUpdaterData
    >
  ) => void;

  export type stepSpecific<
    value extends instantiateSteps,
    target extends StepNumbers<value>
  > = <
    field extends chosenFields<resolvedStep<value, target>> = 'all',
    strict extends boolean = true,
    partial extends boolean = false,
    additionalCtx extends Record<string, unknown> = {},
    additionalUpdaterData extends Record<string, unknown> = {}
  >(
    options: StepSpecificUpdateOptions<
      value,
      target,
      field,
      strict,
      partial,
      additionalCtx,
      additionalUpdaterData
    >
  ) => void;
  export type StepSpecificHelperFn<
    value extends instantiateSteps,
    chosenSteps extends HelperFnChosenSteps.main<value, StepNumbers<value>>
  > = {
    [key in HelperFnChosenSteps.resolve<value, chosenSteps>]: stepSpecific<
      value,
      key
    >;
  };
  export type createHelperFnForAllSteps<
    value extends instantiateSteps,
    chosenSteps extends HelperFnChosenSteps.main<value, StepNumbers<value>>
  > = chosenSteps extends HelperFnChosenSteps.defaultStringOption
    ? StepSpecificHelperFn<value, chosenSteps>
    : never;
  export type createHelperFnForTupleSteps<
    value extends instantiateSteps,
    chosenSteps extends HelperFnChosenSteps.main<value, StepNumbers<value>>
  > = chosenSteps extends HelperFnChosenSteps.tupleNotation<StepNumbers<value>>
    ? StepSpecificHelperFn<value, chosenSteps>
    : never;
  export type createHelperFnForObjectSteps<
    value extends instantiateSteps,
    chosenSteps extends HelperFnChosenSteps.main<value, StepNumbers<value>>
  > = chosenSteps extends HelperFnChosenSteps.objectNotation<StepNumbers<value>>
    ? // StepSpecificHelperFn already maps only the resolved selector keys. Remapping
      // every optional object-notation key would turn unselected helpers into never.
      StepSpecificHelperFn<value, chosenSteps>
    : never;
  export type HelperFn<
    value extends instantiateSteps,
    chosenSteps extends HelperFnChosenSteps.main<value, StepNumbers<value>>
  > = general<value> &
    // The chosen steps only narrow `ctx`. Every step can be targeted, as with `targetStep`.
    StepSpecificHelperFn<value, chosenSteps | 'all'>;
}
