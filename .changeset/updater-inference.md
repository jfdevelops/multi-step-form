---
'@jfdevelops/multi-step-form-core': patch
'@jfdevelops/react-multi-step-form': patch
---

Fix `update` types: a returned literal such as `'camel'` no longer needs `as const`, and a configured `label` can be updated to any text.
