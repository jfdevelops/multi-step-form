---
'@jfdevelops/multi-step-form-core': minor
'@jfdevelops/react-multi-step-form': minor
---

Let `update` and `reset` in helper functions target every step by name, such as `update.step2(...)` in a `step1` helper. `reset({ targetStep })` in a helper no longer throws.

In a React step component, `reset({ targetStep: 'step2' })` now resets that step. Before, it reset the component's own step. Resetting selected fields also notifies subscribers once instead of twice.
