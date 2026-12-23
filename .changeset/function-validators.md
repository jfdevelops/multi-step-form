---
'@jfdevelops/multi-step-form-core': minor
'@jfdevelops/react-multi-step-form': minor
---

Accept a plain function as the `validator` of `createHelperFn` and as a step's `validateFields`. It returns the validated value and throws when the input is invalid.

Helper callbacks now receive the validator's output as `data`, as its type already said. Before, they received the unvalidated input, so a schema's transformations were lost. The argument a helper takes is now typed from the validator's input, so calls that pass the wrong type are reported by TypeScript.

`ctxData` now also applies to helpers without a validator.
