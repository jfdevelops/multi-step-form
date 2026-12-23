---
'@jfdevelops/multi-step-form-core': minor
'@jfdevelops/react-multi-step-form': minor
---

Update only the step that changed. Other steps keep their object identity, their `isComplete` and `validateFields` are not run again, and step functions such as `update` stay referentially stable.

`isComplete` is now evaluated only when its own step's fields change. A predicate that reads anything other than the values it receives no longer refreshes when another step updates.
