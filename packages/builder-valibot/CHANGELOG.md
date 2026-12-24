# @jfdevelops/multi-step-form-builder-valibot

## 1.1.2

### Patch Changes

- @jfdevelops/multi-step-form-builder-core@1.1.2

## 1.1.1

### Patch Changes

- @jfdevelops/multi-step-form-builder-core@1.1.1

## 1.1.0

### Minor Changes

- 8d4063d: Validate a union of objects against the option its value chose, when a required literal or enum property tells the options apart. Issues now point at the field that is wrong, such as `shape.radius`, instead of saying the whole value matches no option. An unknown choice is reported on the property that makes it.

  The Zod adapter builds these unions with `z.discriminatedUnion` and the Valibot adapter with `v.variant`. `findDiscriminator` is exported, and custom schema builders can call `ctx.discriminator(node)`.

### Patch Changes

- Updated dependencies [8d4063d]
- Updated dependencies [42b9442]
- Updated dependencies [f99199f]
  - @jfdevelops/multi-step-form-builder-core@1.1.0

## 1.0.0

### Major Changes

- f76572b: Add the headless form builder: a framework-agnostic builder store with a schema tree for every field, typed default values, form settings, step validation compiled by a chosen Standard Schema library (Zod, Valibot, ArkType, Effect, Yup, Joi or the built-in validator), TypeScript code generation, and headless React elements and hooks (drag and drop, schema editor, live preview, generated code).

### Patch Changes

- Updated dependencies [f76572b]
  - @jfdevelops/multi-step-form-builder-core@1.0.0
