---
title: Errors, events, and invariants
description: Handle structured runtime errors, observe form changes, and assert integration assumptions.
order: 70
---

Use diagnostics to explain an invalid configuration or operation at its source.
Runtime contract errors are distinct from a visitor entering an invalid email.

In this guide you will:

- Catch structured library errors.
- Choose the error family to investigate.
- Observe updates and resets.
- Print debug output.
- Assert assumptions with lazy messages.

## Inspect a library error

```ts
import { MultiStepFormError } from '@jfdevelops/multi-step-form-core';

export function describeFormFailure(error: unknown) {
  if (error instanceof MultiStepFormError) {
    return { code: error.code, message: error.message, context: error.context };
  }

  return { message: error instanceof Error ? error.message : 'Unknown failure' };
}
```

Library errors carry `code`, `scope`, and `context` alongside their message.
`renderMessage` can render the error's structured data with another formatter;
`toJSON` produces diagnostic data suitable for serialization. Include only
appropriate context in application logging because answers may be present.

## Find the relevant error family

| Area | Error exports |
| --- | --- |
| Instance dispatch | `InvalidInstanceError`, `NoActiveInstanceError` |
| Selection and reads | `InvalidKeyError`, `InvalidContextError`, `InvalidStepError`, `InvalidFieldError` |
| Configuration | `InvalidFieldConfigError`, `InvalidStepConfigError`, `InvalidFormConfigError` |
| Operations | `InvalidHelperInputError`, `InvalidUpdateError`, `UpdateMismatchError` |
| Rendering and conversion | `InvalidComponentError`, `InvalidTransformationError` |
| Environment and runtime integrity | `InvalidStorageError`, `InvalidInternalStateError` |

The matching exported context types describe each error's diagnostic payload.
Catch a specific class when recovery differs, such as selecting an allowed
instance, rather than matching text in `error.message`.

`createMultiStepFormError` is the builder for the library's structured error
classes. Use it when extending tooling with the same code/scope/context pattern;
ordinary application validation usually needs domain messages, not a new runtime
contract error class.

## Observe updates and resets

```ts
import { defineMultiStepForm } from '@jfdevelops/multi-step-form-core';

const createRegistration = defineMultiStepForm({
  instances: ['client', 'admin'],
  steps: {
    step1: { title: 'Contact', fields: { email: { defaultValue: '' } } },
  },
}).configure({
  onEvent: ({ type, instance, step, fields }) => {
    console.info(type, { instance, step, fields });
  },
});
```

`onEvent` runs after an update or reset completes and subscribers are notified,
even when the resulting value is the same. Send the event to whichever logger or
analytics service your application already uses. Type a separate handler with
`MultiStepFormEventHandler`, or its argument with `MultiStepFormEvent`.

| Property | Value |
| --- | --- |
| `type` | `'step.updated'` or `'step.reset'` |
| `instance` | The instance name, or `'default'` when none are declared |
| `step` | The step key, such as `'step1'` |
| `fields` | The targeted paths, such as `['fields.email.defaultValue']`, or `'all'` |

Events never include answers. Later releases may add event types, so ignore a
`type` you do not handle. An error thrown by the handler is logged to the console
and does not undo the change. A promise returned by the handler is not awaited, so
an async handler must catch its own rejections.

An update skipped by its `conditions` produces no event. Neither does loading an
async step, resolving overrides, or calling `stepSchema.sync()`. A text input
usually updates on every keystroke, so debounce expensive work.

## Print debug output

Set `debug: true` on one update or reset to print what it does to the console.
This continues the previous example:

```ts
const registration = createRegistration({ instance: 'client' });

registration.stepSchema.value.step1.update({
  fields: ['fields.email.defaultValue'],
  updater: 'ada@example.com',
  debug: true,
});
```

Set `storage.debug` in `.configure()` to log a warning when no storage is
available and answers are only kept in memory.

> **Warning:** Debug output for an update includes answers. Use it during
> development only.

`MultiStepFormLogger`, `MultiStepFormLoggerOptions` and `DEFAULT_LOGGER_PREFIX`
are deprecated and will be removed in the next major version. Use `onEvent` to
observe a form and your own logger for application messages.

## Assert an integration assumption

```ts
import { invariant, createInvariant, type Invariant } from '@jfdevelops/multi-step-form-core';

const assertRegistration: Invariant = createInvariant('Registration');
const stepNames = ['step1', 'step2'];
invariant(stepNames.length > 0, 'At least one step is required');
assertRegistration(stepNames.includes('step1'), (formatter) =>
  `Expected contact among ${formatter.format(stepNames)}`,
);
```

The message callback runs only when the condition fails and receives an
`Intl.ListFormat`. You can supply another error constructor as the third
argument. Annotate a named assertion callable with `Invariant` when TypeScript
requires an explicit assertion-function type.

## Next steps

- [Troubleshoot React integrations](../../../react/v1/troubleshooting.md)
- [Understand update scopes](action-factories.md)
- [Builder validation issues](../../../react/v1/builder/troubleshooting.md)
