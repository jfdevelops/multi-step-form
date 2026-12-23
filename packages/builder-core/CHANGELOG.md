# @jfdevelops/multi-step-form-builder-core

## 1.1.2

### Patch Changes

- Updated dependencies [11729a2]
- Updated dependencies [11729a2]
- Updated dependencies [11729a2]
  - @jfdevelops/multi-step-form-core@1.3.0

## 1.1.1

### Patch Changes

- Updated dependencies [74581ca]
- Updated dependencies [74581ca]
- Updated dependencies [d28977a]
- Updated dependencies [d28977a]
- Updated dependencies [74581ca]
  - @jfdevelops/multi-step-form-core@1.2.0

## 1.1.0

### Minor Changes

- 8d4063d: Validate a union of objects against the option its value chose, when a required literal or enum property tells the options apart. Issues now point at the field that is wrong, such as `shape.radius`, instead of saying the whole value matches no option. An unknown choice is reported on the property that makes it.

  The Zod adapter builds these unions with `z.discriminatedUnion` and the Valibot adapter with `v.variant`. `findDiscriminator` is exported, and custom schema builders can call `ctx.discriminator(node)`.

- 42b9442: Stop shipping ArkType. It only checked the context of the library's own errors, which TypeScript already covers. Error classes, their context types and `createMultiStepFormError` are unchanged, and `defineContext` still accepts any Standard Schema. With `@jfdevelops/create-error` 0.3 it also accepts a function that returns the context or throws.

  The packages are also marked free of side effects, so bundlers drop the parts an application doesn't import.

- f99199f: Report limits no value can meet together, such as a minimum above the maximum, as an `unsatisfiable-schema` error from `validateDefinition`. Validators and generated code now leave out rules a stricter one covers, and the built-in validator reports only a value's first failing minimum and maximum.

  `normalizeSchema` and `findContradiction` are exported for custom adapters and editors.

### Patch Changes

- Updated dependencies [42b9442]
- Updated dependencies [f1b0816]
- Updated dependencies [fbc9972]
  - @jfdevelops/multi-step-form-core@1.1.0

## 1.0.0

### Major Changes

- f76572b: Add the headless form builder: a framework-agnostic builder store with a schema tree for every field, typed default values, form settings, step validation compiled by a chosen Standard Schema library (Zod, Valibot, ArkType, Effect, Yup, Joi or the built-in validator), TypeScript code generation, and headless React elements and hooks (drag and drop, schema editor, live preview, generated code).

### Patch Changes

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
