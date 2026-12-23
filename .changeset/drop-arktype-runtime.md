---
'@jfdevelops/multi-step-form-core': minor
'@jfdevelops/react-multi-step-form': minor
'@jfdevelops/multi-step-form-builder-core': minor
---

Stop shipping ArkType. It only checked the context of the library's own errors, which TypeScript already covers. Error classes, their context types and `createMultiStepFormError` are unchanged, and `defineContext` still accepts any Standard Schema. With `@jfdevelops/create-error` 0.3 it also accepts a function that returns the context or throws.

The packages are also marked free of side effects, so bundlers drop the parts an application doesn't import.
