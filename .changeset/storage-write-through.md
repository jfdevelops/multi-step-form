---
'@jfdevelops/multi-step-form-core': patch
'@jfdevelops/react-multi-step-form': patch
---

Keep live values intact when storage is configured. Updates no longer read their own write back from storage, which turned nested dates, files and other values JSON can't represent into plain data. Storage is still read when a form is created and on an explicit `stepSchema.sync()`.
