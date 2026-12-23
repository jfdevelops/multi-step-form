---
'@jfdevelops/multi-step-form-core': minor
'@jfdevelops/react-multi-step-form': minor
---

Stop serializing values for debug messages when `debug` is off. Updates and `ctxData` did this for every discarded message, which was wasted work and threw for values JSON can't represent.

Add `storage.debug` to log a warning when no storage is available. The warning existed but could never be shown.

Use `-` as the default delimiter when a logger prefix is appended or prepended, instead of printing `undefined`. `<Selector debug>` no longer logs its raw prefix.
