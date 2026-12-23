---
'@jfdevelops/multi-step-form-core': minor
'@jfdevelops/react-multi-step-form': minor
---

Add `onEvent` to `.configure()`. It is called after a step is updated or reset with the event type, instance, step and targeted fields, and never with field values.

Deprecate `MultiStepFormLogger`, `MultiStepFormLoggerOptions` and `DEFAULT_LOGGER_PREFIX`. They will be removed in the next major version. The `debug` options stay.
