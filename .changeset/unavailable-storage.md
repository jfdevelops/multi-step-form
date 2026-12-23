---
'@jfdevelops/multi-step-form-core': patch
'@jfdevelops/react-multi-step-form': patch
---

Keep forms working when `localStorage` is missing, blocked or full. Defining a form no longer throws, and answers stay in memory. A rejected write logs one console warning. Set `throwWhenUndefined` to throw an `InvalidStorageError` when storage is missing or blocked.
