import type { Updater } from '@/utils/types';
import { InvalidStorageError } from '@/errors/invalid-storage';
import { MultiStepFormLogger } from '@/utils/logger';

export type DefaultStorageKey = typeof DEFAULT_STORAGE_KEY;
export interface BaseStorageConfig<TKey extends string> {
  key: TKey;
  store?: Storage;
  /**
  * An extra option to throw an error when no storage is available, either because
  * {@linkcode window} is `undefined` or because the browser blocks `localStorage`
  * @default false
  */
  throwWhenUndefined?: boolean;
  /**
  * Logs a warning when no storage is available and values are only kept in memory
  * @default false
  */
  debug?: boolean;
}
export type StorageConfig<
TData,
TKey extends string
> = BaseStorageConfig<TKey> & {
  data: TData;
};

const WINDOW_UNDEFINED_MESSAGE =
'"window" is undefined. No storage is available';
const LOCAL_STORAGE_UNAVAILABLE_MESSAGE =
'"localStorage" is unavailable. Values are only kept in memory';
export const DEFAULT_STORAGE_KEY = 'MultiStepForm';

/**
* The store of a form that only lives in memory. It holds nothing, so
* {@linkcode MultiStepFormStorage} never serializes values for it.
*
* @internal
*/
export const noopStorage: Storage = {
  length: 0,
  clear() {},
  getItem() {
    return null;
  },
  key() {
    return null;
  },
  removeItem() {},
  setItem() {},
};

/**
* Browsers throw when `localStorage` is read while site data is blocked, and some
* environments define `window` without it.
*/
function getLocalStorage(): Storage | undefined {
  try {
    return window.localStorage ?? undefined;
  } catch {
    return undefined;
  }
}

/**
* Converts Date strings back to Date objects for fields with type: 'date'.
*/
function convertDateStringsToDates(parsed: unknown): unknown {
  if (!parsed || typeof parsed !== 'object') {
    return parsed;
  }

  const converted = Array.isArray(parsed) ? [...parsed] : { ...parsed };

  // Iterate through each step
  for (const [stepKey, stepValue] of Object.entries(converted)) {
    if (
      !stepValue ||
      typeof stepValue !== 'object' ||
      !('fields' in stepValue) ||
      typeof stepValue.fields !== 'object'
    ) {
      continue;
    }

    const fields = { ...(stepValue.fields as Record<string, unknown>) };
    let hasChanges = false;

    // Iterate through each field
    for (const [fieldName, fieldValue] of Object.entries(fields)) {
      if (
        !fieldValue ||
        typeof fieldValue !== 'object' ||
        !('type' in fieldValue) ||
        !('defaultValue' in fieldValue)
      ) {
        continue;
      }

      // Check if field has type: 'date' and defaultValue is a string
      if (
        fieldValue.type === 'date' &&
        typeof fieldValue.defaultValue === 'string'
      ) {
        // Convert string to Date
        const dateValue = new Date(fieldValue.defaultValue);

        // Only convert if it's a valid date
        if (!Number.isNaN(dateValue.getTime())) {
          fields[fieldName] = {
            ...fieldValue,
            defaultValue: dateValue,
          };
          hasChanges = true;
        }
      }
    }

    // Update the step with converted fields if there were changes
    if (hasChanges) {
      (converted as Record<string, unknown>)[stepKey] = {
        ...stepValue,
        fields,
      };
    }
  }

  return converted;
}

export class MultiStepFormStorage<
data,
key extends string = DefaultStorageKey
> {
  readonly key: key;
  readonly store!: Storage;
  readonly data: data;
  private readonly log: MultiStepFormLogger;
  private readonly shouldRunActions: boolean;
  private readonly throwWhenUndefined: boolean;
  private hasWarnedAboutWrite = false;

  constructor(config: StorageConfig<data, key>) {
    const { key, data, store, throwWhenUndefined = false, debug = false } = config;

    this.log = new MultiStepFormLogger({
      debug,
      prefix: DEFAULT_STORAGE_KEY,
    });
    this.key = key;
    this.data = data;
    this.throwWhenUndefined = throwWhenUndefined;

    if (store) {
      this.store = store;
      this.shouldRunActions = true;
    } else if (typeof window !== 'undefined') {
      const localStorage = getLocalStorage();

      this.shouldRunActions = localStorage !== undefined;

      if (localStorage) {
        this.store = localStorage;
      } else {
        this.log.warn(LOCAL_STORAGE_UNAVAILABLE_MESSAGE);
      }
    } else {
      this.shouldRunActions = false;
      this.log.warn(WINDOW_UNDEFINED_MESSAGE);
    }
  }

  private throwOnEmptyStore() {
    if (!this.throwWhenUndefined) {
      return;
    }

    InvalidStorageError.invariant(this.store, {
      reason:
        typeof window === 'undefined'
          ? WINDOW_UNDEFINED_MESSAGE
          : LOCAL_STORAGE_UNAVAILABLE_MESSAGE,
      key: this.key,
      operation: 'access',
    });
  }

  private warnAboutWrite(error: unknown) {
    if (this.hasWarnedAboutWrite) {
      return;
    }

    this.hasWarnedAboutWrite = true;
    // The logger is silent unless debugging, but losing persistence should be visible.
    console.warn(
      `[${DEFAULT_STORAGE_KEY}] Unable to save "${this.key}". Values are only kept in memory until a write succeeds.`,
      error,
    );
  }

  private resolveValue(value: Updater<data>) {
    if (typeof value === 'function') {
      return (value as (input: data) => data)(this.data);
    }

    return value;
  }

  /** Reads the saved text. A store that refuses access is treated like an empty one. */
  private readItem() {
    try {
      return this.store.getItem(this.key);
    } catch (error) {
      InvalidStorageError.invariant(!this.throwWhenUndefined, {
        reason: `Unable to read storage: ${String(error)}`,
        key: this.key,
        operation: 'read',
      });

      return null;
    }
  }

  hasKey() {
    this.throwOnEmptyStore();

    // An unavailable browser store is treated like an empty store so callers can
    // use the same storage API during SSR without branching on the environment.
    if (!this.shouldRunActions) {
      return false;
    }

    return this.readItem() !== null;
  }

  get() {
    this.throwOnEmptyStore();

    if (!this.shouldRunActions) {
      return;
    }

    const item = this.readItem();

    if (typeof item === 'string') {
      let parsed: unknown;

      try {
        parsed = JSON.parse(item);
      } catch (error) {
        if (!(error instanceof SyntaxError)) {
          throw error;
        }

        // A stale or partially written value should not prevent the form from mounting.
        // Removing it lets the schema fall back to its configured defaults on this sync.
        this.store.removeItem(this.key);

        return;
      }

      const converted = convertDateStringsToDates(parsed);

      return converted as data;
    }
  }

  remove() {
    this.throwOnEmptyStore();

    if (!this.shouldRunActions) {
      return;
    }

    this.store.removeItem(this.key);
  }

  add(value: Updater<data>) {
    this.throwOnEmptyStore();

    // Serializing for a store that keeps nothing is wasted work, and would throw for values
    // JSON can't represent.
    if (!this.shouldRunActions || this.store === noopStorage) {
      return;
    }

    const resolvedValue = JSON.stringify(this.resolveValue(value));

    try {
      this.store.setItem(this.key, resolvedValue);
    } catch (error) {
      // A full or blocked store must not stop the live form from updating.
      this.warnAboutWrite(error);
    }
  }
}
