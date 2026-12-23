---
'@jfdevelops/multi-step-form-core': patch
'@jfdevelops/react-multi-step-form': patch
---

Load saved answers correctly after a form definition changes. Steps added since the answers were saved are no longer missing, and removed steps no longer come back. Saved step `state` is also kept when a lazy step loads.

Only field values and step `state` are restored from storage. Titles and other step settings now always come from the definition, so a title changed at runtime with `update` is no longer kept after a reload.
