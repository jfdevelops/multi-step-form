# @jfdevelops/react-multi-step-form

## 1.3.0

### Minor Changes

- 11729a2: Stop serializing values for debug messages when `debug` is off. Updates and `ctxData` did this for every discarded message, which was wasted work and threw for values JSON can't represent.

  Add `storage.debug` to log a warning when no storage is available. The warning existed but could never be shown.

  Use `-` as the default delimiter when a logger prefix is appended or prepended, instead of printing `undefined`. `<Selector debug>` no longer logs its raw prefix.

- 11729a2: Add `onEvent` to `.configure()`. It is called after a step is updated or reset with the event type, instance, step and targeted fields, and never with field values.

  Deprecate `MultiStepFormLogger`, `MultiStepFormLoggerOptions` and `DEFAULT_LOGGER_PREFIX`. They will be removed in the next major version. The `debug` options stay.

### Patch Changes

- 11729a2: Skip JSON serialization for storage writes when an instance isn't persisted. This removes wasted work on every update, and the storage error when a field was set to a value JSON can't represent.
- Updated dependencies [11729a2]
- Updated dependencies [11729a2]
- Updated dependencies [11729a2]
  - @jfdevelops/multi-step-form-core@1.3.0

## 1.2.0

### Minor Changes

- 74581ca: Accept a plain function as the `validator` of `createHelperFn` and as a step's `validateFields`. It returns the validated value and throws when the input is invalid.

  Helper callbacks now receive the validator's output as `data`, as its type already said. Before, they received the unvalidated input, so a schema's transformations were lost. The argument a helper takes is now typed from the validator's input, so calls that pass the wrong type are reported by TypeScript.

  `ctxData` now also applies to helpers without a validator.

- 74581ca: Let `update` and `reset` in helper functions target every step by name, such as `update.step2(...)` in a `step1` helper. `reset({ targetStep })` in a helper no longer throws.

  In a React step component, `reset({ targetStep: 'step2' })` now resets that step. Before, it reset the component's own step. Resetting selected fields also notifies subscribers once instead of twice.

- 8092077: Accept `Render` as an alias of `render` in `createComponent`, `forField`, `createHook` and `withForm`. React's lint rules treat a capitalized function as a component, so hooks can be called in it without a lint error.

### Patch Changes

- 2ecddfa: Declare `react` 18 or 19 as a peer dependency.
- d28977a: Load saved answers correctly after a form definition changes. Steps added since the answers were saved are no longer missing, and removed steps no longer come back. Saved step `state` is also kept when a lazy step loads.

  Only field values and step `state` are restored from storage. Titles and other step settings now always come from the definition, so a title changed at runtime with `update` is no longer kept after a reload.

- d28977a: Keep forms working when `localStorage` is missing, blocked or full. Defining a form no longer throws, and answers stay in memory. A rejected write logs one console warning. Set `throwWhenUndefined` to throw an `InvalidStorageError` when storage is missing or blocked.
- 74581ca: Fix `update` types: a returned literal such as `'camel'` no longer needs `as const`, and a configured `label` can be updated to any text.
- Updated dependencies [74581ca]
- Updated dependencies [74581ca]
- Updated dependencies [d28977a]
- Updated dependencies [d28977a]
- Updated dependencies [74581ca]
  - @jfdevelops/multi-step-form-core@1.2.0

## 1.1.0

### Minor Changes

- 42b9442: Stop shipping ArkType. It only checked the context of the library's own errors, which TypeScript already covers. Error classes, their context types and `createMultiStepFormError` are unchanged, and `defineContext` still accepts any Standard Schema. With `@jfdevelops/create-error` 0.3 it also accepts a function that returns the context or throws.

  The packages are also marked free of side effects, so bundlers drop the parts an application doesn't import.

- f1b0816: Update only the step that changed. Other steps keep their object identity, their `isComplete` and `validateFields` are not run again, and step functions such as `update` stay referentially stable.

  `isComplete` is now evaluated only when its own step's fields change. A predicate that reads anything other than the values it receives no longer refreshes when another step updates.

### Patch Changes

- fbc9972: Keep live values intact when storage is configured. Updates no longer read their own write back from storage, which turned nested dates, files and other values JSON can't represent into plain data. Storage is still read when a form is created and on an explicit `stepSchema.sync()`.
- Updated dependencies [42b9442]
- Updated dependencies [f1b0816]
- Updated dependencies [fbc9972]
  - @jfdevelops/multi-step-form-core@1.1.0

## 1.0.0

### Major Changes

- 1c4e6d9: Restore the complete schema surface on form definitions, including a type-only exact step union, while keeping configured instances independent.

  Return `NoCurrentData` and `ProgressText` components from render-context helpers, align single-step instance components with step-specific render inputs, and replace every `createComponent` overload with the object-only `{ render }` API.

- 8f3b1b1: Add the React `defineMultiStepForm` factory (mirroring core instances/storage) and migrate to per-instance `.withOverrides(...)` instead of step-level `overrides`.

  BREAKING CHANGE: step-level `overrides` on the step config is removed — use `createForm({ instance }).withOverrides(...)` (chainable with `.withForm()` / `.withContext()`).

- 85e4f84: Exit alpha prerelease mode and enter beta.
- c9d8633: Replace the curried `withForm.render` API with `render(context, customProps)`, keep the strongly typed render context subscribed to current step data, and add reactive `getCurrentStepData`, `getProgress`, and `isStepComplete` callbacks so render implementations do not need to call the equivalent hooks. Preserve each step's exact `isComplete` function, remove widened `step${number}` indexes from render context and context-hook targets, preserve contextual typing and custom prop inference through override chains and injected form call sites, and resolve omitted casing to the exact default casing and label types.

  Normalize resolved core step keys before generating step helpers so `update`, `reset`, completion, and helper functions carry only concrete schema steps and are not intersected with duplicate copies during React form enrichment.

  Remove the legacy `createMultiStepFormSchema` factory in favor of the single `defineMultiStepForm(...).configure(...)` flow. Preserve exact field metadata and strongly typed `isComplete` inputs through definition factories, normalize array transformation types to honest arrays of schema step values, and migrate package tests, examples, and documentation to the definition API.

  Strip internal update/reset/component helpers from the runtime `withForm.render` step projection, validate dynamic `isStepComplete` targets with `InvalidStepError`, and make step-specific `enabledForSteps` validation use the same concrete string keys exposed by the public API.

  Remove function-valued properties entirely from resolved updater payloads instead of exposing them as required `never` properties, and make partial path updates recursively accept partial array items.

  Preserve unrelated step state during resets, persist synchronous override failures, recover from malformed stored JSON using form defaults, consistently validate dynamic render-context step targets, and retain exact custom field metadata and resolved step keys through public definition chains.

- 90eaceb: Require reusable field components created from configured factories to receive the form instance they render against, preventing shared components from reading whichever instance was most recently active.

  Allow `createComponent.forField` to omit its configured field and return a reusable component with a required, strongly typed `field` prop for selecting any field in the target step.

  Restore React render utilities for components selecting multiple steps or all steps, including configured form aliases and reactive selectors. These components now expose documented `defaultValues.grouped` and `defaultValues.flat` views.

  Preserve duplicate field names in `defaultValues.flat` by grouping their values under the selected step keys instead of overwriting an earlier step.

  Expose `Field` to components selecting multiple steps or all steps, using qualified names such as `step1.firstName` to route field subscriptions, suspense, updates, and resets without ambiguity.

### Minor Changes

- d99989d: Add a `fields` selector to `createComponent.forField` so reusable selectable components can narrow their accepted field prop and render data.
- 000bd64: Keep unique multi-step default values flat while grouping only duplicate field names by step, and add `asReusable(field)` to selectable `createComponent.forField` components.
- 3a3386d: Add optional, instance-isolated step state with literal or field-derived values, typed single-field selectors, dependency-aware resets, storage reconciliation, and resolved state access in core and React forms.
- a8a6ff4: feat(react): type `useStep` errors and expose override failures per step

  `useStep()` now exposes override resolution errors on the current step and defaults the `error` property to `Error | undefined`. Callers can also override the error type at the hook call site with `useStep<MyError>()`.

- fb8f86f: Add reusable conditional update and reset APIs, typed step and field scopes, a generic condition-tree engine, and React `createHook` scheduling for component helper functions.
- Support lazy async step definitions through defineMultiStepForm while keeping factory creation synchronous. Resolve loaders through the existing status, error, retry, and Suspense APIs and preserve loaded state, validation, resets, persisted values, and React component factories.
- 5468bc4: feat(react): add step-level overrides, suspend, and useStep support
- cac1881: refactor: remove `useFormInstance` from `createComponent` and type `Form` by default

  - Removes the `useFormInstance` option from the second `createComponent` overload — the `Form` component from an external form library can now be composed manually in the callback instead
  - `Form` (the default `<form>` wrapper) is now always present in the `createComponent` callback type when no custom `withForm()` config is supplied, matching existing runtime behaviour
  - Simplifies `StepSpecificComponent.options` from 5 type params to 3
  - Removes `formInstanceOptions`, `DEFAULT_FORM_INSTANCE_ALIAS`, and `defaultFormInstanceAlias` from the public API

- 60064bc: Add strongly typed `createComponent.forField` factories at schema, step, definition, and configured-factory levels. Configured factories reuse the component definition across active instances while keeping each instance's state and subscriptions isolated.
- f90817f: # Add form-library adapters

  Add a typed form-library adapter boundary to React `createComponent` and introduce
  the TanStack Form integration package with bidirectional field synchronization.
  Configured integrations are enabled by default and can be disabled per component.

### Patch Changes

- 3417323: # Adds Deep Keys Support

  - core: `MultiStepFormStepSchema.getValue()`
  - react: `<Field />` component's `name` prop
    - `defaultValue` and `onInputChange` support the deep values as well

- a51ec1f: fix: keep `forField` components working after an instance's first field update, and add `bindToInstance`/`bindToField` to bind instance and field separately

  A `forField`/`stepCreateComponentFn` component built from a definition's factory would throw resolving `.forField` on `undefined` the next time a new field type rendered, once the bound instance had persisted at least one field update through storage — `value[step].createComponent` was only ever attached once, in the constructor, and every update replaced `value` without it.

  Selectable and single-field components built this way can now also bind their `instance` and their `field` independently and in either order via `bindToInstance`/`bindToField` (renamed from `asReusable`), instead of requiring an `instance` prop on every render:

  ```tsx
  const TextField = createForm.stepSchema.value.step1.createComponent.forField({
    fields: ["firstName", "lastName"],
    render: (field) => <p>{field.defaultValue}</p>,
  });

  const SchemaTextField = TextField.bindToInstance(schema);
  const FirstName = SchemaTextField.bindToField("firstName");
  <FirstName />;
  ```

  `instance` is also generic per call/per `bindToInstance` binding now, rather than fixed to one type for every component built from a definition — narrow it further via `configure<TCasing, TInstanceSchema>()`.

- 1656b9c: fix: rerender form context consumers after step data updates (#189)
- e215a55: Ensures `<Selector />`'s children will rerender each its `value` changes
- 86d5405: Correct `createComponent.forField` return props so generated components forward Field options other than the internally owned `name` and `children`, while continuing to infer and accept custom render props.
- 638be2f: Preserve the full step field union when `createComponent.forField` omits `fields`, while narrowing only when an explicit `fields` selector is provided.
- 67d04aa: fix: resolve current step data from form context (#189)
- a382686: Restore the complete schema surface, including the exact type-only step union and `stepSchema`, on the callable factory returned by `defineMultiStepForm().configure()` while keeping factory and instance state isolated.
- 6bd7a7d: Add the core `createValueOverride` factory API and immediately run overrides attached with `withOverrides`.
- 9ee7371: Updating an array set as a `defaultValue` during schema initialization, now updates properly
- e128be0: Moved types and functions out of namespaces (`fields` and `steps`) to fix import issue
- cdd4ad8: Add configured `defaultOverrides` that run for every form instance.
- 645b4c5: feat: expose `defaultValues` in `createComponent` callback

  `defaultValues` is now available directly in the `createComponent` callback, providing the same flat map of field default values that was previously only accessible via the removed `useFormInstance.render` input.

- 06e7d7d: Fixes `form` being `undefined`
- 6342d93: fix: restore custom `Form` type in `createComponent` callback when using `withForm({ render })`

  When `withForm()` was called with only `render` (no `alias` or `enabledForSteps`), the `Form` parameter in the `createComponent` callback was incorrectly typed as the generic HTML form element instead of the user's custom form component. This has been fixed.

- 7fcf3d7: Fix the non-deprecated `useSelector` options signature at runtime.
- 5b8612c: Adds full support for deep fields for the `<Field />` component (previously, only type support was available)
- 600b08e: Fixes `name` prop in `<Field />` component not supporting deep keys
- 73efa2c: fix: rerender whole-schema consumers after form data updates (#189)
- aa86af0: Preserve complete resolved field metadata across public core and React helpers.
- 94c7f38: Caches `ctx` value in `useSelector` and `<Selector />`
- e7365ed: Only expose and inject a `Form` component in `createComponent` render input after the schema has been configured with `.withForm()`.
- 6fea1ed: Preserve step-specific helpers for partial object selectors and isolate configured factory schemas from shared browser storage.
- 22ced19: Adds `options` argument to `onInputChange` and `reset` (`<Field />` props)
- d18c881: Makes sure packages actually get built
- 2b40eaf: fix: omit disabled field labels and restore reactive field selector props

  Disabled field labels are now omitted from the resolved field config and from React `Field` children props instead of being exposed as `false` or `undefined`. This also fixes React field selector children so `selected.value` updates with the latest form state.

- a12650c: Adds new `selectorFn` prop to the `Field` component. Providing a value for the `selectorFn` will internally wrap the `<Field />`'s children with a `<Selector />`.
- aa44c0b: Preserve the internal Field type namespace in published declarations so consumer render callbacks retain strongly typed field props.
- bc94bee: Changes storage module so that the actions (get, add, remove) are only ran if `window` is defined OR a specific store is provided and `window` is defined
- a26edfb: Restore the full strongly typed `stepData` selector on schema-level `createComponent`, including `'all'`, exact step tuples, and object notation.
- a30bd78: Renames core package to `@jfdevelops/multi-step-form-core`
- 638a38f: Prevent `withOverrides` from being chained a second time on the same instance, removing the race where a superseded instance's override resolver could still run.
- b51aabb: Adds convenient `reset` method
- ed7b13a: Ensures the latest selector value is used in `createUseSelector`
- 8733428: Fixes `ctx.{currentStep}` being `undefined` when calling step specific `createComponent` function with a custom `useFormInstance` and no `ctxData`
- eb69762: This update brings changes to the following functions:

  - `createHelperFn`
  - `update`

  ### `createHelperFn`

  - adds ability to create custom `ctx`
  - makes `update` available in callback

  `update`

  - changes function signature

- 8537ac7: Makes step data reactive in `createComponent` function
- e915ae1: Deeply expand nested field default values in the `defaultValues.flat` type.
- 2276a41: fix: tighten override field inference and preserve omitted field defaults

  Resolved override data now exposes exact step field keys without a generic string index, which restores field inference in both core and React step consumers. This also adds regression coverage to ensure partial override patches do not remove untouched step fields at runtime.

- 81ccf36: fix: expose the helper-style `update` API to step-specific components
- 59c70b0: fix: preserve custom `Form` inference in built package declarations

  Ensures the generated declaration files keep the `withForm()` schema type enriched with the custom form config, so consumers importing the published package receive the same `Form` props inference as source-level tests.

- 92040f3: Allow reusable factory field components to bind to any created multi-step form schema, including schemas finalized with `withForm()` and `withContext()`.
- 9cc12f1: fix: restore missing types removed during type system rewrite (#182)

  - Added `StrippedResolvedStep<T, withFunctions>` to `@jfdevelops/multi-step-form-core`
  - Added `CreateStepSpecificComponentCallback` to `@jfdevelops/react-multi-step-form`
  - Added `MultiStepFormSchema.resolvedStep<T>` utility type to the `MultiStepFormSchema` namespace
  - Exported `StepSpecificComponent` and related types from the react package public API via `export * from './steps'`

- 648984e: fix: stop exposing `bindToField`/`bindToInstance` at runtime once that slot is already bound

  Every wrapper produced by `withReusableField` exposed both `bindToField` and `bindToInstance` regardless of whether a slot was already fixed — an instance-bound, field-bound, or fully bound component still had both methods at runtime even though its type no longer does. Calling one of those "rebound" a component without error, but the inner wrapper injects its originally-bound value last, so the component silently kept reading and writing the original instance/field instead. A caller relying only on the types never hit this, but plain JS, `as any`, or a type-erasing HOC could.

  `bindToField`/`bindToInstance` are now only attached for slots that aren't already bound, so calling either on an already-bound component throws instead of silently doing nothing.

- 15beff8: Add optional selector options to `useStep` for granular subscriptions while preserving complete-result subscriptions when no selector is provided.
- bc9dacd: Adds option to storage for throwing an error when `window` is `undefined`
- 9c04b45: fix: restore override field inference in react schema factory

  Aligns the React schema factory with the core factory so step `overrides` callbacks receive properly inferred `fields` data. Also adds regression coverage to ensure partial override patches still preserve untouched step fields through `withForm()` and `withContext()`.

- fdfdfc9: fix: restore `Form` inference in step component callback types

  Restores the custom `Form` component typing for `step.createComponent(...)` callbacks when using `withForm({ render })`, and also restores the exported `CreateStepSpecificComponentCallback` helper type so it carries the same inferred `Form` props.

- 3337c5d: Adds support for the `update` method in the `createHelperFn` callback in the react package
- 8fb3e43: Fixes `createStepSpecificComponentImpl`'s `input` when calling with `formInstance` and `ctxData`
- 25e6275: Stabilize React package test worker startup on Windows.
- 2d71e9f: Add static custom-error invariants and migrate package invariant failures to structured error classes.
- 9778039: Keep generated Field and Selector component identities stable across renders so selected inputs retain their DOM node and focus.
- 86cf157: Prevent suspended fields from remounting their children during reactive updates, preserving DOM identity and focus.
- d6ce32e: fix: compare Date objects by timestamp in selectors
- 74ded92: Brings `resetFn` support to `createHelperFn`
- 2d59e87: `onInputChange` of the `<Field />` component has access to the most up to date data for that field
- 86efa89: `form.render`'s first param, `data.steps` is now the right type and value

  providing a custom `storage.key` actually works

- e4ff33e: Update version to work with npm
- 5fb1988: Accept Standard Schema and custom function validators in `createUpdate.withInput`, validate reusable update inputs at runtime, allow update execution to be deferred, and add a React hook for stable deferred callbacks.
- 160d9a9: Fixes type import errors and `createComponent` not being available per step
- 40eb66d: Adds new option to `createComponent` for creating custom `ctx` that will be available in the `fn`
- Updated dependencies [3417323]
- Updated dependencies [1c4e6d9]
- Updated dependencies [e215a55]
- Updated dependencies [2cf0908]
- Updated dependencies [6bd7a7d]
- Updated dependencies [9ee7371]
- Updated dependencies [e93899c]
- Updated dependencies [cb22d7e]
- Updated dependencies [ef9ff3c]
- Updated dependencies [e128be0]
- Updated dependencies [cdd4ad8]
- Updated dependencies [a44ace5]
- Updated dependencies [85e4f84]
- Updated dependencies [daecb01]
- Updated dependencies [883d7f7]
- Updated dependencies [292732c]
- Updated dependencies [5b8612c]
- Updated dependencies [4deca4f]
- Updated dependencies [5217d0b]
- Updated dependencies [3a3386d]
- Updated dependencies [c9d8633]
- Updated dependencies [aa86af0]
- Updated dependencies [6fea1ed]
- Updated dependencies [04c486e]
- Updated dependencies [d18c881]
- Updated dependencies [8af979e]
- Updated dependencies [2b40eaf]
- Updated dependencies [bc94bee]
- Updated dependencies [53e536d]
- Updated dependencies [fb8f86f]
- Updated dependencies [a30bd78]
- Updated dependencies [638a38f]
- Updated dependencies
- Updated dependencies [b51aabb]
- Updated dependencies [937e061]
- Updated dependencies [5a99db7]
- Updated dependencies [84b9a58]
- Updated dependencies [eb69762]
- Updated dependencies [1b13492]
- Updated dependencies [2276a41]
- Updated dependencies [81ccf36]
- Updated dependencies [94b45a4]
- Updated dependencies [cad92bf]
- Updated dependencies [c9e561d]
- Updated dependencies [9cc12f1]
- Updated dependencies [bc9dacd]
- Updated dependencies [9c04b45]
- Updated dependencies [ffed50d]
- Updated dependencies [3337c5d]
- Updated dependencies [2d71e9f]
- Updated dependencies [dcbf92e]
- Updated dependencies [74ded92]
- Updated dependencies [fe74361]
- Updated dependencies [14ba84a]
- Updated dependencies [86efa89]
- Updated dependencies [6ef9644]
- Updated dependencies [9778039]
- Updated dependencies [5fb1988]
- Updated dependencies [160d9a9]
- Updated dependencies [40eb66d]
  - @jfdevelops/multi-step-form-core@1.0.0

## 1.0.0-beta.17

### Minor Changes

- Support lazy async step definitions through defineMultiStepForm while keeping factory creation synchronous. Resolve loaders through the existing status, error, retry, and Suspense APIs and preserve loaded state, validation, resets, persisted values, and React component factories.

### Patch Changes

- Updated dependencies
  - @jfdevelops/multi-step-form-core@1.0.0-beta.11

## 1.0.0-beta.16

### Minor Changes

- f90817f: # Add form-library adapters

  Add a typed form-library adapter boundary to React `createComponent` and introduce
  the TanStack Form integration package with bidirectional field synchronization.
  Configured integrations are enabled by default and can be disabled per component.

## 1.0.0-beta.15

### Patch Changes

- 5fb1988: Accept Standard Schema and custom function validators in `createUpdate.withInput`, validate reusable update inputs at runtime, allow update execution to be deferred, and add a React hook for stable deferred callbacks.
- Updated dependencies [5fb1988]
  - @jfdevelops/multi-step-form-core@1.0.0-beta.10

## 1.0.0-beta.14

### Patch Changes

- 7fcf3d7: Fix the non-deprecated `useSelector` options signature at runtime.

## 1.0.0-beta.13

### Minor Changes

- 3a3386d: Add optional, instance-isolated step state with literal or field-derived values, typed single-field selectors, dependency-aware resets, storage reconciliation, and resolved state access in core and React forms.

### Patch Changes

- Updated dependencies [3a3386d]
  - @jfdevelops/multi-step-form-core@1.0.0-beta.9

## 1.0.0-beta.12

### Minor Changes

- fb8f86f: Add reusable conditional update and reset APIs, typed step and field scopes, a generic condition-tree engine, and React `createHook` scheduling for component helper functions.

### Patch Changes

- Updated dependencies [fb8f86f]
  - @jfdevelops/multi-step-form-core@1.0.0-beta.8

## 1.0.0-beta.11

### Patch Changes

- a51ec1f: fix: keep `forField` components working after an instance's first field update, and add `bindToInstance`/`bindToField` to bind instance and field separately

  A `forField`/`stepCreateComponentFn` component built from a definition's factory would throw resolving `.forField` on `undefined` the next time a new field type rendered, once the bound instance had persisted at least one field update through storage — `value[step].createComponent` was only ever attached once, in the constructor, and every update replaced `value` without it.

  Selectable and single-field components built this way can now also bind their `instance` and their `field` independently and in either order via `bindToInstance`/`bindToField` (renamed from `asReusable`), instead of requiring an `instance` prop on every render:

  ```tsx
  const TextField = createForm.stepSchema.value.step1.createComponent.forField({
    fields: ["firstName", "lastName"],
    render: (field) => <p>{field.defaultValue}</p>,
  });

  const SchemaTextField = TextField.bindToInstance(schema);
  const FirstName = SchemaTextField.bindToField("firstName");
  <FirstName />;
  ```

  `instance` is also generic per call/per `bindToInstance` binding now, rather than fixed to one type for every component built from a definition — narrow it further via `configure<TCasing, TInstanceSchema>()`.

- 648984e: fix: stop exposing `bindToField`/`bindToInstance` at runtime once that slot is already bound

  Every wrapper produced by `withReusableField` exposed both `bindToField` and `bindToInstance` regardless of whether a slot was already fixed — an instance-bound, field-bound, or fully bound component still had both methods at runtime even though its type no longer does. Calling one of those "rebound" a component without error, but the inner wrapper injects its originally-bound value last, so the component silently kept reading and writing the original instance/field instead. A caller relying only on the types never hit this, but plain JS, `as any`, or a type-erasing HOC could.

  `bindToField`/`bindToInstance` are now only attached for slots that aren't already bound, so calling either on an already-bound component throws instead of silently doing nothing.

## 1.0.0-beta.10

### Patch Changes

- Updated dependencies [292732c]
  - @jfdevelops/multi-step-form-core@1.0.0-beta.7

## 1.0.0-beta.9

### Patch Changes

- 9778039: Keep generated Field and Selector component identities stable across renders so selected inputs retain their DOM node and focus.
- Updated dependencies [9778039]
  - @jfdevelops/multi-step-form-core@1.0.0-beta.6

## 1.0.0-beta.8

### Patch Changes

- 638a38f: Prevent `withOverrides` from being chained a second time on the same instance, removing the race where a superseded instance's override resolver could still run.
- Updated dependencies [638a38f]
- Updated dependencies [94b45a4]
  - @jfdevelops/multi-step-form-core@1.0.0-beta.5

## 1.0.0-beta.7

### Patch Changes

- 6bd7a7d: Add the core `createValueOverride` factory API and immediately run overrides attached with `withOverrides`.
- cdd4ad8: Add configured `defaultOverrides` that run for every form instance.
- aa86af0: Preserve complete resolved field metadata across public core and React helpers.
- e915ae1: Deeply expand nested field default values in the `defaultValues.flat` type.
- Updated dependencies [6bd7a7d]
- Updated dependencies [cdd4ad8]
- Updated dependencies [aa86af0]
  - @jfdevelops/multi-step-form-core@1.0.0-beta.4

## 1.0.0-beta.6

### Minor Changes

- 000bd64: Keep unique multi-step default values flat while grouping only duplicate field names by step, and add `asReusable(field)` to selectable `createComponent.forField` components.

## 1.0.0-beta.5

### Minor Changes

- d99989d: Add a `fields` selector to `createComponent.forField` so reusable selectable components can narrow their accepted field prop and render data.

### Patch Changes

- 638be2f: Preserve the full step field union when `createComponent.forField` omits `fields`, while narrowing only when an explicit `fields` selector is provided.
- 92040f3: Allow reusable factory field components to bind to any created multi-step form schema, including schemas finalized with `withForm()` and `withContext()`.

## 1.0.0-beta.4

### Major Changes

- 90eaceb: Require reusable field components created from configured factories to receive the form instance they render against, preventing shared components from reading whichever instance was most recently active.

  Allow `createComponent.forField` to omit its configured field and return a reusable component with a required, strongly typed `field` prop for selecting any field in the target step.

  Restore React render utilities for components selecting multiple steps or all steps, including configured form aliases and reactive selectors. These components now expose documented `defaultValues.grouped` and `defaultValues.flat` views.

  Preserve duplicate field names in `defaultValues.flat` by grouping their values under the selected step keys instead of overwriting an earlier step.

  Expose `Field` to components selecting multiple steps or all steps, using qualified names such as `step1.firstName` to route field subscriptions, suspense, updates, and resets without ambiguity.

### Patch Changes

- aa44c0b: Preserve the internal Field type namespace in published declarations so consumer render callbacks retain strongly typed field props.

## 1.0.0-beta.3

### Patch Changes

- a382686: Restore the complete schema surface, including the exact type-only step union and `stepSchema`, on the callable factory returned by `defineMultiStepForm().configure()` while keeping factory and instance state isolated.
- e7365ed: Only expose and inject a `Form` component in `createComponent` render input after the schema has been configured with `.withForm()`.
- 6fea1ed: Preserve step-specific helpers for partial object selectors and isolate configured factory schemas from shared browser storage.
- a26edfb: Restore the full strongly typed `stepData` selector on schema-level `createComponent`, including `'all'`, exact step tuples, and object notation.
- Updated dependencies [6fea1ed]
  - @jfdevelops/multi-step-form-core@1.0.0-beta.3

## 1.0.0-beta.2

### Major Changes

- 1c4e6d9: Restore the complete schema surface on form definitions, including a type-only exact step union, while keeping configured instances independent.

  Return `NoCurrentData` and `ProgressText` components from render-context helpers, align single-step instance components with step-specific render inputs, and replace every `createComponent` overload with the object-only `{ render }` API.

### Minor Changes

- 60064bc: Add strongly typed `createComponent.forField` factories at schema, step, definition, and configured-factory levels. Configured factories reuse the component definition across active instances while keeping each instance's state and subscriptions isolated.

### Patch Changes

- 86d5405: Correct `createComponent.forField` return props so generated components forward Field options other than the internally owned `name` and `children`, while continuing to infer and accept custom render props.
- Updated dependencies [1c4e6d9]
  - @jfdevelops/multi-step-form-core@1.0.0-beta.2

## 1.0.0-beta.1

### Major Changes

- c9d8633: Replace the curried `withForm.render` API with `render(context, customProps)`, keep the strongly typed render context subscribed to current step data, and add reactive `getCurrentStepData`, `getProgress`, and `isStepComplete` callbacks so render implementations do not need to call the equivalent hooks. Preserve each step's exact `isComplete` function, remove widened `step${number}` indexes from render context and context-hook targets, preserve contextual typing and custom prop inference through override chains and injected form call sites, and resolve omitted casing to the exact default casing and label types.

  Normalize resolved core step keys before generating step helpers so `update`, `reset`, completion, and helper functions carry only concrete schema steps and are not intersected with duplicate copies during React form enrichment.

  Remove the legacy `createMultiStepFormSchema` factory in favor of the single `defineMultiStepForm(...).configure(...)` flow. Preserve exact field metadata and strongly typed `isComplete` inputs through definition factories, normalize array transformation types to honest arrays of schema step values, and migrate package tests, examples, and documentation to the definition API.

  Strip internal update/reset/component helpers from the runtime `withForm.render` step projection, validate dynamic `isStepComplete` targets with `InvalidStepError`, and make step-specific `enabledForSteps` validation use the same concrete string keys exposed by the public API.

  Remove function-valued properties entirely from resolved updater payloads instead of exposing them as required `never` properties, and make partial path updates recursively accept partial array items.

  Preserve unrelated step state during resets, persist synchronous override failures, recover from malformed stored JSON using form defaults, consistently validate dynamic render-context step targets, and retain exact custom field metadata and resolved step keys through public definition chains.

### Patch Changes

- Updated dependencies [c9d8633]
- Updated dependencies [cad92bf]
  - @jfdevelops/multi-step-form-core@1.0.0-beta.1

## 1.0.0-beta.0

### Major Changes

- 8f3b1b1: Add the React `defineMultiStepForm` factory (mirroring core instances/storage) and migrate to per-instance `.withOverrides(...)` instead of step-level `overrides`.

  BREAKING CHANGE: step-level `overrides` on the step config is removed — use `createForm({ instance }).withOverrides(...)` (chainable with `.withForm()` / `.withContext()`).

- 85e4f84: Exit alpha prerelease mode and enter beta.

### Patch Changes

- Updated dependencies [a44ace5]
- Updated dependencies [85e4f84]
  - @jfdevelops/multi-step-form-core@1.0.0-beta.0

## 1.0.0-alpha.55

### Patch Changes

- 15beff8: Add optional selector options to `useStep` for granular subscriptions while preserving complete-result subscriptions when no selector is provided.
- 86cf157: Prevent suspended fields from remounting their children during reactive updates, preserving DOM identity and focus.

## 1.0.0-alpha.54

### Patch Changes

- 25e6275: Stabilize React package test worker startup on Windows.
- 2d71e9f: Add static custom-error invariants and migrate package invariant failures to structured error classes.
- Updated dependencies [cb22d7e]
- Updated dependencies [daecb01]
- Updated dependencies [53e536d]
- Updated dependencies [2d71e9f]
- Updated dependencies [6ef9644]
  - @jfdevelops/multi-step-form-core@1.0.0-alpha.37

## 1.0.0-alpha.53

### Patch Changes

- 81ccf36: fix: expose the helper-style `update` API to step-specific components
- Updated dependencies [81ccf36]
  - @jfdevelops/multi-step-form-core@1.0.0-alpha.36

## 1.0.0-alpha.52

### Patch Changes

- d6ce32e: fix: compare Date objects by timestamp in selectors

## 1.0.0-alpha.51

### Patch Changes

- 9c04b45: fix: restore override field inference in react schema factory

  Aligns the React schema factory with the core factory so step `overrides` callbacks receive properly inferred `fields` data. Also adds regression coverage to ensure partial override patches still preserve untouched step fields through `withForm()` and `withContext()`.

- Updated dependencies [9c04b45]
  - @jfdevelops/multi-step-form-core@1.0.0-alpha.35

## 1.0.0-alpha.50

### Minor Changes

- a8a6ff4: feat(react): type `useStep` errors and expose override failures per step

  `useStep()` now exposes override resolution errors on the current step and defaults the `error` property to `Error | undefined`. Callers can also override the error type at the hook call site with `useStep<MyError>()`.

### Patch Changes

- 2276a41: fix: tighten override field inference and preserve omitted field defaults

  Resolved override data now exposes exact step field keys without a generic string index, which restores field inference in both core and React step consumers. This also adds regression coverage to ensure partial override patches do not remove untouched step fields at runtime.

- Updated dependencies [2276a41]
  - @jfdevelops/multi-step-form-core@1.0.0-alpha.34

## 1.0.0-alpha.49

### Minor Changes

- 5468bc4: feat(react): add step-level overrides, suspend, and useStep support

### Patch Changes

- Updated dependencies [14ba84a]
  - @jfdevelops/multi-step-form-core@1.0.0-alpha.33

## 1.0.0-alpha.48

### Patch Changes

- Updated dependencies [c9e561d]
  - @jfdevelops/multi-step-form-core@1.0.0-alpha.32

## 1.0.0-alpha.47

### Patch Changes

- Updated dependencies [04c486e]
  - @jfdevelops/multi-step-form-core@1.0.0-alpha.31

## 1.0.0-alpha.46

### Patch Changes

- Updated dependencies [1b13492]
  - @jfdevelops/multi-step-form-core@1.0.0-alpha.30

## 1.0.0-alpha.45

### Patch Changes

- 2b40eaf: fix: omit disabled field labels and restore reactive field selector props

  Disabled field labels are now omitted from the resolved field config and from React `Field` children props instead of being exposed as `false` or `undefined`. This also fixes React field selector children so `selected.value` updates with the latest form state.

- Updated dependencies [2b40eaf]
  - @jfdevelops/multi-step-form-core@1.0.0-alpha.29

## 1.0.0-alpha.44

### Patch Changes

- 59c70b0: fix: preserve custom `Form` inference in built package declarations

  Ensures the generated declaration files keep the `withForm()` schema type enriched with the custom form config, so consumers importing the published package receive the same `Form` props inference as source-level tests.

## 1.0.0-alpha.43

### Patch Changes

- fdfdfc9: fix: restore `Form` inference in step component callback types

  Restores the custom `Form` component typing for `step.createComponent(...)` callbacks when using `withForm({ render })`, and also restores the exported `CreateStepSpecificComponentCallback` helper type so it carries the same inferred `Form` props.

## 1.0.0-alpha.42

### Patch Changes

- 6342d93: fix: restore custom `Form` type in `createComponent` callback when using `withForm({ render })`

  When `withForm()` was called with only `render` (no `alias` or `enabledForSteps`), the `Form` parameter in the `createComponent` callback was incorrectly typed as the generic HTML form element instead of the user's custom form component. This has been fixed.

## 1.0.0-alpha.41

### Patch Changes

- 645b4c5: feat: expose `defaultValues` in `createComponent` callback

  `defaultValues` is now available directly in the `createComponent` callback, providing the same flat map of field default values that was previously only accessible via the removed `useFormInstance.render` input.

## 1.0.0-alpha.40

### Minor Changes

- cac1881: refactor: remove `useFormInstance` from `createComponent` and type `Form` by default

  - Removes the `useFormInstance` option from the second `createComponent` overload — the `Form` component from an external form library can now be composed manually in the callback instead
  - `Form` (the default `<form>` wrapper) is now always present in the `createComponent` callback type when no custom `withForm()` config is supplied, matching existing runtime behaviour
  - Simplifies `StepSpecificComponent.options` from 5 type params to 3
  - Removes `formInstanceOptions`, `DEFAULT_FORM_INSTANCE_ALIAS`, and `defaultFormInstanceAlias` from the public API

## 1.0.0-alpha.39

### Patch Changes

- 73efa2c: fix: rerender whole-schema consumers after form data updates (#189)

## 1.0.0-alpha.38

### Patch Changes

- 1656b9c: fix: rerender form context consumers after step data updates (#189)
- 67d04aa: fix: resolve current step data from form context (#189)

## 1.0.0-alpha.37

### Patch Changes

- 9cc12f1: fix: restore missing types removed during type system rewrite (#182)

  - Added `StrippedResolvedStep<T, withFunctions>` to `@jfdevelops/multi-step-form-core`
  - Added `CreateStepSpecificComponentCallback` to `@jfdevelops/react-multi-step-form`
  - Added `MultiStepFormSchema.resolvedStep<T>` utility type to the `MultiStepFormSchema` namespace
  - Exported `StepSpecificComponent` and related types from the react package public API via `export * from './steps'`

- 160d9a9: Fixes type import errors and `createComponent` not being available per step
- Updated dependencies [9cc12f1]
- Updated dependencies [160d9a9]
  - @jfdevelops/multi-step-form-core@1.0.0-alpha.28

## 1.0.0-alpha.36

### Patch Changes

- e128be0: Moved types and functions out of namespaces (`fields` and `steps`) to fix import issue
- Updated dependencies [e128be0]
  - @jfdevelops/multi-step-form-core@1.0.0-alpha.27

## 1.0.0-alpha.35

### Patch Changes

- Updated dependencies [4deca4f]
  - @jfdevelops/multi-step-form-core@1.0.0-alpha.26

## 1.0.0-alpha.34

### Patch Changes

- Updated dependencies [ffed50d]
  - @jfdevelops/multi-step-form-core@1.0.0-alpha.25

## 1.0.0-alpha.33

### Patch Changes

- Updated dependencies [ef9ff3c]
  - @jfdevelops/multi-step-form-core@1.0.0-alpha.24

## 1.0.0-alpha.32

### Patch Changes

- Updated dependencies [5a99db7]
  - @jfdevelops/multi-step-form-core@1.0.0-alpha.23

## 1.0.0-alpha.31

### Patch Changes

- 5b8612c: Adds full support for deep fields for the `<Field />` component (previously, only type support was available)
- Updated dependencies [5b8612c]
  - @jfdevelops/multi-step-form-core@1.0.0-alpha.22

## 1.0.0-alpha.30

### Patch Changes

- e215a55: Ensures `<Selector />`'s children will rerender each its `value` changes
- Updated dependencies [e215a55]
  - @jfdevelops/multi-step-form-core@1.0.0-alpha.21

## 1.0.0-alpha.29

### Patch Changes

- ed7b13a: Ensures the latest selector value is used in `createUseSelector`

## 1.0.0-alpha.28

### Patch Changes

- 22ced19: Adds `options` argument to `onInputChange` and `reset` (`<Field />` props)
- Updated dependencies [dcbf92e]
  - @jfdevelops/multi-step-form-core@1.0.0-alpha.20

## 1.0.0-alpha.27

### Patch Changes

- a12650c: Adds new `selectorFn` prop to the `Field` component. Providing a value for the `selectorFn` will internally wrap the `<Field />`'s children with a `<Selector />`.

## 1.0.0-alpha.26

### Patch Changes

- 94c7f38: Caches `ctx` value in `useSelector` and `<Selector />`

## 1.0.0-alpha.25

### Patch Changes

- Updated dependencies [883d7f7]
  - @jfdevelops/multi-step-form-core@1.0.0-alpha.19

## 1.0.0-alpha.24

### Patch Changes

- 06e7d7d: Fixes `form` being `undefined`

## 1.0.0-alpha.23

### Patch Changes

- d18c881: Makes sure packages actually get built
- Updated dependencies [d18c881]
  - @jfdevelops/multi-step-form-core@1.0.0-alpha.18

## 1.0.0-alpha.22

### Patch Changes

- 8537ac7: Makes step data reactive in `createComponent` function
- Updated dependencies [fe74361]
  - @jfdevelops/multi-step-form-core@1.0.0-alpha.17

## 1.0.0-alpha.21

### Patch Changes

- fcad2df: Fixes `ctx.{currentStep}` being `undefined` when calling step specific `createComponent` function with a custom `useFormInstance` and no `ctxData`

## 1.0.0-alpha.20

### Patch Changes

- Updated dependencies [cddc63c]
- Updated dependencies [a206091]
  - @jfdevelops/multi-step-form-core@1.0.0-alpha.16

## 1.0.0-alpha.19

### Patch Changes

- d0a9fdb: Fixes `createStepSpecificComponentImpl`'s `input` when calling with `formInstance` and `ctxData`

## 1.0.0-alpha.18

### Patch Changes

- Updated dependencies [7f33ec1]
  - @jfdevelops/multi-step-form-core@1.0.0-alpha.15

## 1.0.0-alpha.17

### Patch Changes

- 44fef3a: Brings `resetFn` support to `createHelperFn`
- Updated dependencies [44fef3a]
  - @jfdevelops/multi-step-form-core@1.0.0-alpha.14

## 1.0.0-alpha.16

### Patch Changes

- a8a9502: Adds convenient `reset` method
- Updated dependencies [a8a9502]
  - @jfdevelops/multi-step-form-core@1.0.0-alpha.13

## 1.0.0-alpha.15

### Patch Changes

- 915b62b: Renames core package to `@jfdevelops/multi-step-form-core`
- Updated dependencies [915b62b]
  - @jfdevelops/multi-step-form-core@1.0.0-alpha.12

## 1.0.0-alpha.14

### Patch Changes

- Updated dependencies [2cf0908]
- Updated dependencies [5217d0b]
  - @jfdevelops/multi-step-form@1.0.0-alpha.11

## 1.0.0-alpha.13

### Patch Changes

- e4ff33e: Update version to work with npm

## 1.0.0-alpha.12

### Patch Changes

- 2d59e87: `onInputChange` of the `<Field />` component has access to the most up to date data for that field

## 1.0.0-alpha.11

### Patch Changes

- 600b08e: Fixes `name` prop in `<Field />` component not supporting deep keys

## 1.0.0-alpha.10

### Patch Changes

- # Adds Deep Keys Support
  - core: `MultiStepFormStepSchema.getValue()`
  - react: `<Field />` component's `name` prop
    - `defaultValue` and `onInputChange` support the deep values as well
- Updated dependencies
  - @jfdevelops/multi-step-form@1.0.0-alpha.10

## 1.0.0-alpha.9

### Patch Changes

- Updating an array set as a `defaultValue` during schema initialization, now updates properly
- Updated dependencies
  - @jfdevelops/multi-step-form@1.0.0-alpha.9

## 1.0.0-alpha.8

### Patch Changes

- `form.render`'s first param, `data.steps` is now the right type and value

  providing a custom `storage.key` actually works

- Updated dependencies
  - @jfdevelops/multi-step-form@1.0.0-alpha.8

## 1.0.0-alpha.7

### Patch Changes

- Changes storage module so that the actions (get, add, remove) are only ran if `window` is defined OR a specific store is provided and `window` is defined
- Updated dependencies
  - @jfdevelops/multi-step-form@1.0.0-alpha.7

## 1.0.0-alpha.6

### Patch Changes

- Adds option to storage for throwing an error when `window` is `undefined`
- Updated dependencies
  - @jfdevelops/multi-step-form@1.0.0-alpha.6

## 1.0.0-alpha.5

### Patch Changes

- Adds support for the `update` method in the `createHelperFn` callback in the react package
- Updated dependencies
  - @jfdevelops/multi-step-form@1.0.0-alpha.5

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

- Updated dependencies
  - @jfdevelops/multi-step-form@1.0.0-alpha.4

## 1.0.0-alpha.3

### Patch Changes

- Adds new option to `createComponent` for creating custom `ctx` that will be available in the `fn`
- Updated dependencies
  - @jfdevelops/multi-step-form@1.0.0-alpha.3
