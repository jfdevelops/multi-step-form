---
'@jfdevelops/multi-step-form-builder-core': minor
'@jfdevelops/multi-step-form-builder-zod': minor
'@jfdevelops/multi-step-form-builder-valibot': minor
---

Validate a union of objects against the option its value chose, when a required literal or enum property tells the options apart. Issues now point at the field that is wrong, such as `shape.radius`, instead of saying the whole value matches no option. An unknown choice is reported on the property that makes it.

The Zod adapter builds these unions with `z.discriminatedUnion` and the Valibot adapter with `v.variant`. `findDiscriminator` is exported, and custom schema builders can call `ctx.discriminator(node)`.
