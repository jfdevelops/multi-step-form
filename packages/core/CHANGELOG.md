# @jfdevelops/multi-step-form-core

## 1.3.0

### Minor Changes

- 11729a2: Stop serializing values for debug messages when `debug` is off. Updates and `ctxData` did this for every discarded message, which was wasted work and threw for values JSON can't represent.

  Add `storage.debug` to log a warning when no storage is available. The warning existed but could never be shown.

  Use `-` as the default delimiter when a logger prefix is appended or prepended, instead of printing `undefined`. `<Selector debug>` no longer logs its raw prefix.

- 11729a2: Add `onEvent` to `.configure()`. It is called after a step is updated or reset with the event type, instance, step and targeted fields, and never with field values.

  Deprecate `MultiStepFormLogger`, `MultiStepFormLoggerOptions` and `DEFAULT_LOGGER_PREFIX`. They will be removed in the next major version. The `debug` options stay.

### Patch Changes

- 11729a2: Skip JSON serialization for storage writes when an instance isn't persisted. This removes wasted work on every update, and the storage error when a field was set to a value JSON can't represent.

## 1.2.0

### Minor Changes

- 74581ca: Accept a plain function as the `validator` of `createHelperFn` and as a step's `validateFields`. It returns the validated value and throws when the input is invalid.

  Helper callbacks now receive the validator's output as `data`, as its type already said. Before, they received the unvalidated input, so a schema's transformations were lost. The argument a helper takes is now typed from the validator's input, so calls that pass the wrong type are reported by TypeScript.

  `ctxData` now also applies to helpers without a validator.

- 74581ca: Let `update` and `reset` in helper functions target every step by name, such as `update.step2(...)` in a `step1` helper. `reset({ targetStep })` in a helper no longer throws.

  In a React step component, `reset({ targetStep: 'step2' })` now resets that step. Before, it reset the component's own step. Resetting selected fields also notifies subscribers once instead of twice.

### Patch Changes

- d28977a: Load saved answers correctly after a form definition changes. Steps added since the answers were saved are no longer missing, and removed steps no longer come back. Saved step `state` is also kept when a lazy step loads.

  Only field values and step `state` are restored from storage. Titles and other step settings now always come from the definition, so a title changed at runtime with `update` is no longer kept after a reload.

- d28977a: Keep forms working when `localStorage` is missing, blocked or full. Defining a form no longer throws, and answers stay in memory. A rejected write logs one console warning. Set `throwWhenUndefined` to throw an `InvalidStorageError` when storage is missing or blocked.
- 74581ca: Fix `update` types: a returned literal such as `'camel'` no longer needs `as const`, and a configured `label` can be updated to any text.

## 1.1.0

### Minor Changes

- 42b9442: Stop shipping ArkType. It only checked the context of the library's own errors, which TypeScript already covers. Error classes, their context types and `createMultiStepFormError` are unchanged, and `defineContext` still accepts any Standard Schema. With `@jfdevelops/create-error` 0.3 it also accepts a function that returns the context or throws.

  The packages are also marked free of side effects, so bundlers drop the parts an application doesn't import.

- f1b0816: Update only the step that changed. Other steps keep their object identity, their `isComplete` and `validateFields` are not run again, and step functions such as `update` stay referentially stable.

  `isComplete` is now evaluated only when its own step's fields change. A predicate that reads anything other than the values it receives no longer refreshes when another step updates.

### Patch Changes

- fbc9972: Keep live values intact when storage is configured. Updates no longer read their own write back from storage, which turned nested dates, files and other values JSON can't represent into plain data. Storage is still read when a form is created and on an explicit `stepSchema.sync()`.

## 1.0.0

### Major Changes

- 1c4e6d9: Restore the complete schema surface on form definitions, including a type-only exact step union, while keeping configured instances independent.

  Return `NoCurrentData` and `ProgressText` components from render-context helpers, align single-step instance components with step-specific render inputs, and replace every `createComponent` overload with the object-only `{ render }` API.

- a44ace5: Add `defineMultiStepForm`, an instances-first factory: `defineMultiStepForm({ steps, instances? }).configure({ storage?, update?, nameTransformCasing? })` creates independent named instances that share step/field definitions and helper functions.

  - Storage is optional and per-instance via `configure({ storage: { key, configure: { instances } } })`, with an optional `update.updateStorage` gate (`boolean` or `(instance) => boolean`).
  - Field metadata: `placeholder`, `isRequired` (default `false`), and `errorMessage`. Required fields without an explicit `label` get a trailing `*` on the resolved label.
  - Step `isComplete(data)` predicate, exposed as `step.isComplete()` / `stepSchema.isStepComplete(...)`.
  - New `InvalidInstanceError` and `NoActiveInstanceError`.

  BREAKING CHANGE: step-level `overrides` is removed from the step config — attach overrides per instance with `instance.withOverrides(...)`. For `defineMultiStepForm`, `nameTransformCasing` moves to `.configure()`.

- 85e4f84: Exit alpha prerelease mode and enter beta.
- c9d8633: Replace the curried `withForm.render` API with `render(context, customProps)`, keep the strongly typed render context subscribed to current step data, and add reactive `getCurrentStepData`, `getProgress`, and `isStepComplete` callbacks so render implementations do not need to call the equivalent hooks. Preserve each step's exact `isComplete` function, remove widened `step${number}` indexes from render context and context-hook targets, preserve contextual typing and custom prop inference through override chains and injected form call sites, and resolve omitted casing to the exact default casing and label types.

  Normalize resolved core step keys before generating step helpers so `update`, `reset`, completion, and helper functions carry only concrete schema steps and are not intersected with duplicate copies during React form enrichment.

  Remove the legacy `createMultiStepFormSchema` factory in favor of the single `defineMultiStepForm(...).configure(...)` flow. Preserve exact field metadata and strongly typed `isComplete` inputs through definition factories, normalize array transformation types to honest arrays of schema step values, and migrate package tests, examples, and documentation to the definition API.

  Strip internal update/reset/component helpers from the runtime `withForm.render` step projection, validate dynamic `isStepComplete` targets with `InvalidStepError`, and make step-specific `enabledForSteps` validation use the same concrete string keys exposed by the public API.

  Remove function-valued properties entirely from resolved updater payloads instead of exposing them as required `never` properties, and make partial path updates recursively accept partial array items.

  Preserve unrelated step state during resets, persist synchronous override failures, recover from malformed stored JSON using form defaults, consistently validate dynamic render-context step targets, and retain exact custom field metadata and resolved step keys through public definition chains.

### Minor Changes

- 3a3386d: Add optional, instance-isolated step state with literal or field-derived values, typed single-field selectors, dependency-aware resets, storage reconciliation, and resolved state access in core and React forms.
- 04c486e: feat: add parsers for scalar step-schema `as` transformations
- fb8f86f: Add reusable conditional update and reset APIs, typed step and field scopes, a generic condition-tree engine, and React `createHook` scheduling for component helper functions.
- Support lazy async step definitions through defineMultiStepForm while keeping factory creation synchronous. Resolve loaders through the existing status, error, retry, and Suspense APIs and preserve loaded state, validation, resets, persisted values, and React component factories.
- 14ba84a: feat(core): add step-level overrides with full type inference

  - Added `overrides` callback support on step definitions with strongly-typed `data` parameter (resolved step data with widened field defaults)
  - Added `StepOverrides`, `StepOverridePatch`, `StepOverrideResult`, and `StepResolvedData` public types
  - Added `StepDefaultValues` mapped type with index-signature filtering to produce accurate per-field primitive types
  - Supports both sync and async override functions

### Patch Changes

- 3417323: # Adds Deep Keys Support

  - core: `MultiStepFormStepSchema.getValue()`
  - react: `<Field />` component's `name` prop
    - `defaultValue` and `onInputChange` support the deep values as well

- e215a55: Ensures `<Selector />`'s children will rerender each its `value` changes
- 2cf0908: Fixes `ctx` not being up to date when `createHelperFn` is called
- 6bd7a7d: Add the core `createValueOverride` factory API and immediately run overrides attached with `withOverrides`.
- 9ee7371: Updating an array set as a `defaultValue` during schema initialization, now updates properly
- e93899c: Build every core error with `@jfdevelops/create-error`, validating each error's context with ArkType. Define custom errors with `createMultiStepFormError({ code, scope }).defineContext(schema).implement(({ context, scope }) => message)`; `renderMessage` keeps its `(scope, context)` renderer.
- cb22d7e: Add a typed custom error foundation with scoped context and customizable message rendering.
- ef9ff3c: # Type System Revamp

  - Reduced the amount of generics down to 2 for external types
  - Removed `First` and `Last` types as these weren't being used and was slowing down the TS server due to heavy recursion

  # Removed unused functions

  - `MultiStepFormStepSchema.first()`
  - `MultiStepFormStepSchema.last()`

- e128be0: Moved types and functions out of namespaces (`fields` and `steps`) to fix import issue
- cdd4ad8: Add configured `defaultOverrides` that run for every form instance.
- daecb01: Expose custom error classes and their supporting types from the public API.
- 883d7f7: Performing a partial update preserves that data's structure
- 292732c: Keep concrete step keys in `_instantiateSteps` when step configs declare typed `isComplete` predicates, so `steps.as('string.keys')` no longer collapses to `never`.
- 5b8612c: Adds full support for deep fields for the `<Field />` component (previously, only type support was available)
- 4deca4f: Attempt at fixing import issue...again
- 5217d0b: Fixes the deep path normalization to make updating work properly
- aa86af0: Preserve complete resolved field metadata across public core and React helpers.
- 6fea1ed: Preserve step-specific helpers for partial object selectors and isolate configured factory schemas from shared browser storage.
- d18c881: Makes sure packages actually get built
- 8af979e: Fixes extra keys getting added to result when calling `reset`
- 2b40eaf: fix: omit disabled field labels and restore reactive field selector props

  Disabled field labels are now omitted from the resolved field config and from React `Field` children props instead of being exposed as `false` or `undefined`. This also fixes React field selector children so `selected.value` updates with the latest form state.

- bc94bee: Changes storage module so that the actions (get, add, remove) are only ran if `window` is defined OR a specific store is provided and `window` is defined
- 53e536d: Migrate invalid key failures to the scoped custom error pattern.
- a30bd78: Renames core package to `@jfdevelops/multi-step-form-core`
- 638a38f: Prevent `withOverrides` from being chained a second time on the same instance, removing the race where a superseded instance's override resolver could still run.
- b51aabb: Adds convenient `reset` method
- 937e061: Adds 2 new options for `update`

  - `partial`: allows the target object to be updated partially

    - Defaults to `false`

  - `strict`: ensures the target object can't have extra keys

    - Defaults to `true`

- 5a99db7: Fixes resovled `type` inference
- 84b9a58: By default, it will be `true` if `partial === true` OR `strict === false`
- eb69762: This update brings changes to the following functions:

  - `createHelperFn`
  - `update`

  ### `createHelperFn`

  - adds ability to create custom `ctx`
  - makes `update` available in callback

  `update`

  - changes function signature

- 1b13492: fix: correct step-schema `as` return types
- 2276a41: fix: tighten override field inference and preserve omitted field defaults

  Resolved override data now exposes exact step field keys without a generic string index, which restores field inference in both core and React step consumers. This also adds regression coverage to ensure partial override patches do not remove untouched step fields at runtime.

- 81ccf36: fix: expose the helper-style `update` API to step-specific components
- 94b45a4: Fix storage sync discarding function-valued field metadata (e.g. a date field's `transform`) by restoring it from the in-memory fields instead of the JSON-parsed storage value.
- cad92bf: Make `hasKey()` safely report `false` when storage is unavailable, matching the other storage operations during SSR.
- c9e561d: fix runtime `steps.as(...)` results to expose the typed `value` property alongside `parse()` and `allows()`
- 9cc12f1: fix: restore missing types removed during type system rewrite (#182)

  - Added `StrippedResolvedStep<T, withFunctions>` to `@jfdevelops/multi-step-form-core`
  - Added `CreateStepSpecificComponentCallback` to `@jfdevelops/react-multi-step-form`
  - Added `MultiStepFormSchema.resolvedStep<T>` utility type to the `MultiStepFormSchema` namespace
  - Exported `StepSpecificComponent` and related types from the react package public API via `export * from './steps'`

- bc9dacd: Adds option to storage for throwing an error when `window` is `undefined`
- 9c04b45: fix: restore override field inference in react schema factory

  Aligns the React schema factory with the core factory so step `overrides` callbacks receive properly inferred `fields` data. Also adds regression coverage to ensure partial override patches still preserve untouched step fields through `withForm()` and `withContext()`.

- ffed50d: Fixes import issue (I think)
- 3337c5d: Adds support for the `update` method in the `createHelperFn` callback in the react package
- 2d71e9f: Add static custom-error invariants and migrate package invariant failures to structured error classes.
- dcbf92e: Fixes `Date`s not being able to be `update`d
- 74ded92: Brings `resetFn` support to `createHelperFn`
- fe74361: Fixes storage module storing array's of object improperly
- 86efa89: `form.render`'s first param, `data.steps` is now the right type and value

  providing a custom `storage.key` actually works

- 6ef9644: Fix whole-step updates to validate only the target step and report structured mismatch details.
- 9778039: Use `validateFields` for default step completeness without validating initial values, expose step completeness as a live boolean and non-throwing `validate()` results, and preserve declared keys for `isStepComplete` on named instances.
- 5fb1988: Accept Standard Schema and custom function validators in `createUpdate.withInput`, validate reusable update inputs at runtime, allow update execution to be deferred, and add a React hook for stable deferred callbacks.
- 160d9a9: Fixes type import errors and `createComponent` not being available per step
- 40eb66d: Adds new option to `createComponent` for creating custom `ctx` that will be available in the `fn`

## 1.0.0-beta.11

### Minor Changes

- Support lazy async step definitions through defineMultiStepForm while keeping factory creation synchronous. Resolve loaders through the existing status, error, retry, and Suspense APIs and preserve loaded state, validation, resets, persisted values, and React component factories.

## 1.0.0-beta.10

### Patch Changes

- 5fb1988: Accept Standard Schema and custom function validators in `createUpdate.withInput`, validate reusable update inputs at runtime, allow update execution to be deferred, and add a React hook for stable deferred callbacks.

## 1.0.0-beta.9

### Minor Changes

- 3a3386d: Add optional, instance-isolated step state with literal or field-derived values, typed single-field selectors, dependency-aware resets, storage reconciliation, and resolved state access in core and React forms.

## 1.0.0-beta.8

### Minor Changes

- fb8f86f: Add reusable conditional update and reset APIs, typed step and field scopes, a generic condition-tree engine, and React `createHook` scheduling for component helper functions.

## 1.0.0-beta.7

### Patch Changes

- 292732c: Keep concrete step keys in `_instantiateSteps` when step configs declare typed `isComplete` predicates, so `steps.as('string.keys')` no longer collapses to `never`.

## 1.0.0-beta.6

### Patch Changes

- 9778039: Use `validateFields` for default step completeness without validating initial values, expose step completeness as a live boolean and non-throwing `validate()` results, and preserve declared keys for `isStepComplete` on named instances.

## 1.0.0-beta.5

### Patch Changes

- 638a38f: Prevent `withOverrides` from being chained a second time on the same instance, removing the race where a superseded instance's override resolver could still run.
- 94b45a4: Fix storage sync discarding function-valued field metadata (e.g. a date field's `transform`) by restoring it from the in-memory fields instead of the JSON-parsed storage value.

## 1.0.0-beta.4

### Patch Changes

- 6bd7a7d: Add the core `createValueOverride` factory API and immediately run overrides attached with `withOverrides`.
- cdd4ad8: Add configured `defaultOverrides` that run for every form instance.
- aa86af0: Preserve complete resolved field metadata across public core and React helpers.

## 1.0.0-beta.3

### Patch Changes

- 6fea1ed: Preserve step-specific helpers for partial object selectors and isolate configured factory schemas from shared browser storage.

## 1.0.0-beta.2

### Major Changes

- 1c4e6d9: Restore the complete schema surface on form definitions, including a type-only exact step union, while keeping configured instances independent.

  Return `NoCurrentData` and `ProgressText` components from render-context helpers, align single-step instance components with step-specific render inputs, and replace every `createComponent` overload with the object-only `{ render }` API.

## 1.0.0-beta.1

### Major Changes

- c9d8633: Replace the curried `withForm.render` API with `render(context, customProps)`, keep the strongly typed render context subscribed to current step data, and add reactive `getCurrentStepData`, `getProgress`, and `isStepComplete` callbacks so render implementations do not need to call the equivalent hooks. Preserve each step's exact `isComplete` function, remove widened `step${number}` indexes from render context and context-hook targets, preserve contextual typing and custom prop inference through override chains and injected form call sites, and resolve omitted casing to the exact default casing and label types.

  Normalize resolved core step keys before generating step helpers so `update`, `reset`, completion, and helper functions carry only concrete schema steps and are not intersected with duplicate copies during React form enrichment.

  Remove the legacy `createMultiStepFormSchema` factory in favor of the single `defineMultiStepForm(...).configure(...)` flow. Preserve exact field metadata and strongly typed `isComplete` inputs through definition factories, normalize array transformation types to honest arrays of schema step values, and migrate package tests, examples, and documentation to the definition API.

  Strip internal update/reset/component helpers from the runtime `withForm.render` step projection, validate dynamic `isStepComplete` targets with `InvalidStepError`, and make step-specific `enabledForSteps` validation use the same concrete string keys exposed by the public API.

  Remove function-valued properties entirely from resolved updater payloads instead of exposing them as required `never` properties, and make partial path updates recursively accept partial array items.

  Preserve unrelated step state during resets, persist synchronous override failures, recover from malformed stored JSON using form defaults, consistently validate dynamic render-context step targets, and retain exact custom field metadata and resolved step keys through public definition chains.

### Patch Changes

- cad92bf: Make `hasKey()` safely report `false` when storage is unavailable, matching the other storage operations during SSR.

## 1.0.0-beta.0

### Major Changes

- a44ace5: Add `defineMultiStepForm`, an instances-first factory: `defineMultiStepForm({ steps, instances? }).configure({ storage?, update?, nameTransformCasing? })` creates independent named instances that share step/field definitions and helper functions.

  - Storage is optional and per-instance via `configure({ storage: { key, configure: { instances } } })`, with an optional `update.updateStorage` gate (`boolean` or `(instance) => boolean`).
  - Field metadata: `placeholder`, `isRequired` (default `false`), and `errorMessage`. Required fields without an explicit `label` get a trailing `*` on the resolved label.
  - Step `isComplete(data)` predicate, exposed as `step.isComplete` / `stepSchema.isStepComplete(...)`.
  - New `InvalidInstanceError` and `NoActiveInstanceError`.

  BREAKING CHANGE: step-level `overrides` is removed from the step config — attach overrides per instance with `instance.withOverrides(...)`. For `defineMultiStepForm`, `nameTransformCasing` moves to `.configure()`.

- 85e4f84: Exit alpha prerelease mode and enter beta.

## 1.0.0-alpha.37

### Patch Changes

- cb22d7e: Add a typed custom error foundation with scoped context and customizable message rendering.
- daecb01: Expose custom error classes and their supporting types from the public API.
- 53e536d: Migrate invalid key failures to the scoped custom error pattern.
- 2d71e9f: Add static custom-error invariants and migrate package invariant failures to structured error classes.
- 6ef9644: Fix whole-step updates to validate only the target step and report structured mismatch details.

## 1.0.0-alpha.36

### Patch Changes

- 81ccf36: fix: expose the helper-style `update` API to step-specific components

## 1.0.0-alpha.35

### Patch Changes

- 9c04b45: fix: restore override field inference in react schema factory

  Aligns the React schema factory with the core factory so step `overrides` callbacks receive properly inferred `fields` data. Also adds regression coverage to ensure partial override patches still preserve untouched step fields through `withForm()` and `withContext()`.

## 1.0.0-alpha.34

### Patch Changes

- 2276a41: fix: tighten override field inference and preserve omitted field defaults

  Resolved override data now exposes exact step field keys without a generic string index, which restores field inference in both core and React step consumers. This also adds regression coverage to ensure partial override patches do not remove untouched step fields at runtime.

## 1.0.0-alpha.33

### Minor Changes

- 14ba84a: feat(core): add step-level overrides with full type inference

  - Added `overrides` callback support on step definitions with strongly-typed `data` parameter (resolved step data with widened field defaults)
  - Added `StepOverrides`, `StepOverridePatch`, `StepOverrideResult`, and `StepResolvedData` public types
  - Added `StepDefaultValues` mapped type with index-signature filtering to produce accurate per-field primitive types
  - Supports both sync and async override functions

## 1.0.0-alpha.32

### Patch Changes

- c9e561d: fix runtime `steps.as(...)` results to expose the typed `value` property alongside `parse()` and `allows()`

## 1.0.0-alpha.31

### Minor Changes

- 04c486e: feat: add parsers for scalar step-schema `as` transformations

## 1.0.0-alpha.30

### Patch Changes

- 1b13492: fix: correct step-schema `as` return types

## 1.0.0-alpha.29

### Patch Changes

- 2b40eaf: fix: omit disabled field labels and restore reactive field selector props

  Disabled field labels are now omitted from the resolved field config and from React `Field` children props instead of being exposed as `false` or `undefined`. This also fixes React field selector children so `selected.value` updates with the latest form state.

## 1.0.0-alpha.28

### Patch Changes

- 9cc12f1: fix: restore missing types removed during type system rewrite (#182)

  - Added `StrippedResolvedStep<T, withFunctions>` to `@jfdevelops/multi-step-form-core`
  - Added `CreateStepSpecificComponentCallback` to `@jfdevelops/react-multi-step-form`
  - Added `MultiStepFormSchema.resolvedStep<T>` utility type to the `MultiStepFormSchema` namespace
  - Exported `StepSpecificComponent` and related types from the react package public API via `export * from './steps'`

- 160d9a9: Fixes type import errors and `createComponent` not being available per step

## 1.0.0-alpha.27

### Patch Changes

- e128be0: Moved types and functions out of namespaces (`fields` and `steps`) to fix import issue

## 1.0.0-alpha.26

### Patch Changes

- 4deca4f: Attempt at fixing import issue...again

## 1.0.0-alpha.25

### Patch Changes

- ffed50d: Fixes import issue (I think)

## 1.0.0-alpha.24

### Patch Changes

- ef9ff3c: # Type System Revamp

  - Reduced the amount of generics down to 2 for external types
  - Removed `First` and `Last` types as these weren't being used and was slowing down the TS server due to heavy recursion

  # Removed unused functions

  - `MultiStepFormStepSchema.first()`
  - `MultiStepFormStepSchema.last()`

## 1.0.0-alpha.23

### Patch Changes

- 5a99db7: Fixes resovled `type` inference

## 1.0.0-alpha.22

### Patch Changes

- 5b8612c: Adds full support for deep fields for the `<Field />` component (previously, only type support was available)

## 1.0.0-alpha.21

### Patch Changes

- e215a55: Ensures `<Selector />`'s children will rerender each its `value` changes

## 1.0.0-alpha.20

### Patch Changes

- dcbf92e: Fixes `Date`s not being able to be `update`d

## 1.0.0-alpha.19

### Patch Changes

- 883d7f7: Performing a partial update preserves that data's structure

## 1.0.0-alpha.18

### Patch Changes

- d18c881: Makes sure packages actually get built

## 1.0.0-alpha.17

### Patch Changes

- fe74361: Fixes storage module storing array's of object improperly

## 1.0.0-alpha.16

### Patch Changes

- cddc63c: Fixes extra keys getting added to result when calling `reset`
- a206091: By default, it will be `true` if `partial === true` OR `strict === false`

## 1.0.0-alpha.15

### Patch Changes

- 7f33ec1: Adds 2 new options for `update`

  - `partial`: allows the target object to be updated partially

    - Defaults to `false`

  - `strict`: ensures the target object can't have extra keys

    - Defaults to `true`

## 1.0.0-alpha.14

### Patch Changes

- 44fef3a: Brings `resetFn` support to `createHelperFn`

## 1.0.0-alpha.13

### Patch Changes

- a8a9502: Adds convenient `reset` method

## 1.0.0-alpha.12

### Patch Changes

- 915b62b: Renames core package to `@jfdevelops/multi-step-form-core`

## 1.0.0-alpha.11

### Patch Changes

- 2cf0908: Fixes `ctx` not being up to date when `createHelperFn` is called
- 5217d0b: Fixes the deep path normalization to make updating work properly

## 1.0.0-alpha.10

### Patch Changes

- # Adds Deep Keys Support
  - core: `MultiStepFormStepSchema.getValue()`
  - react: `<Field />` component's `name` prop
    - `defaultValue` and `onInputChange` support the deep values as well

## 1.0.0-alpha.9

### Patch Changes

- Updating an array set as a `defaultValue` during schema initialization, now updates properly

## 1.0.0-alpha.8

### Patch Changes

- `form.render`'s first param, `data.steps` is now the right type and value

  providing a custom `storage.key` actually works

## 1.0.0-alpha.7

### Patch Changes

- Changes storage module so that the actions (get, add, remove) are only ran if `window` is defined OR a specific store is provided and `window` is defined

## 1.0.0-alpha.6

### Patch Changes

- Adds option to storage for throwing an error when `window` is `undefined`

## 1.0.0-alpha.5

### Patch Changes

- Adds support for the `update` method in the `createHelperFn` callback in the react package

## 1.0.0-alpha.4

### Patch Changes

- This update brings changes to the following functions:

  - `createHelperFn`
  - `update`

  ### `createHelperFn`

  - adds ability to create custom `ctx`
  - makes `update` available in callback

  `update`

  - changes function signature

## 1.0.0-alpha.3

### Patch Changes

- Adds new option to `createComponent` for creating custom `ctx` that will be available in the `fn`
