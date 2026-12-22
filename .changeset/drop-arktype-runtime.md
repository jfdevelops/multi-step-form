---
'@jfdevelops/multi-step-form-core': minor
'@jfdevelops/react-multi-step-form': minor
'@jfdevelops/multi-step-form-builder-core': minor
---

Stop shipping ArkType. It only checked the context of the library's own errors, which TypeScript already covers. Error classes, their context types and `createMultiStepFormError` are unchanged, and `defineContext` still accepts any Standard Schema.

The packages are also marked free of side effects, so bundlers drop the parts an application doesn't import.
