---
'@jfdevelops/multi-step-form-core': minor
'@jfdevelops/react-multi-step-form': minor
---

Let `update` and `reset` in helper functions target every step by name, such as `update.step2(...)` in a `step1` helper. `reset({ targetStep })` in a helper no longer throws.
