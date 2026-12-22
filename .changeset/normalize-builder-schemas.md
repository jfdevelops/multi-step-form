---
'@jfdevelops/multi-step-form-builder-core': minor
---

Report rules no value can satisfy together, such as a minimum above the maximum, as an `unsatisfiable-schema` error from `validateDefinition`. Validators and generated code now leave out rules a stricter one covers, and the built-in validator reports only a value's first failing minimum and maximum.

`normalizeSchema` and `findContradiction` are exported for custom adapters and editors.
