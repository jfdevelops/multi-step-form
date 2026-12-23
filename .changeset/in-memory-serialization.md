---
'@jfdevelops/multi-step-form-core': patch
'@jfdevelops/react-multi-step-form': patch
---

Skip JSON serialization for storage writes when an instance isn't persisted. This removes wasted work on every update, and the storage error when a field was set to a value JSON can't represent.
