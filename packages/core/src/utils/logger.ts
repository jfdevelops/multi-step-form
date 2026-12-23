type LogLevel = 'info' | 'warn' | 'error';
/** A function is only called when the message is logged. */
type LogMessage = string | (() => string);

/**
 * @deprecated The logger is becoming internal and will be removed from the public API in the
 * next major version. Use `onEvent` in `.configure()` to observe a form, and your own logger
 * for application messages.
 */
export type MultiStepFormLoggerOptions = {
  debug?: boolean;
  prefix?: string | ((prefix: typeof DEFAULT_LOGGER_PREFIX) => string);
  includeTimestamp?: boolean;
  throwOnError?: boolean;
};

type WrapWithOptions = '[]' | '{}' | 'none';
type ReplacePrefixOptions = {
  action: 'replace';
  value: string;
  wrapWith?: WrapWithOptions;
};
type AppendOrPrependPrefixOptions = {
  action: 'append' | 'prepend';
  value: string;
  delimiter?: string;
  wrapWith?: {
    originalPrefix?: WrapWithOptions;
    addedPrefix?: WrapWithOptions;
  };
};
type PrefixOptions = ReplacePrefixOptions | AppendOrPrependPrefixOptions;
type BaseLogOptions = {
  prefix?: PrefixOptions;
  logLevelOptions?: {
    level?: LogLevel;
    wrapWith?: WrapWithOptions;
  };
  includeTimestamp?: boolean;
};
type ErrorLogOptions = BaseLogOptions & {
  throw?: boolean;
};

/**
 * @deprecated The logger is becoming internal and will be removed from the public API in the
 * next major version. Use `onEvent` in `.configure()` to observe a form, and your own logger
 * for application messages.
 */
export const DEFAULT_LOGGER_PREFIX = 'MultiStepFormSchema';

/**
 * @deprecated The logger is becoming internal and will be removed from the public API in the
 * next major version. Use `onEvent` in `.configure()` to observe a form, and your own logger
 * for application messages.
 */
export class MultiStepFormLogger {
  private readonly debug: boolean;
  private readonly prefix: string = DEFAULT_LOGGER_PREFIX;
  private readonly includeTimestamp: boolean = false;
  private readonly throwOnError: boolean = false;

  constructor(options?: MultiStepFormLoggerOptions) {
    this.debug = options?.debug ?? false;
    if (this.debug && options?.debug) {
      const {
        includeTimestamp = false,
        prefix = DEFAULT_LOGGER_PREFIX,
        throwOnError = false,
      } = options;

      this.includeTimestamp = includeTimestamp;
      this.prefix =
        typeof prefix === 'string' ? prefix : prefix(DEFAULT_LOGGER_PREFIX);
      this.throwOnError = throwOnError;
    }
  }

  private wrapValue(wrapWith: WrapWithOptions, value: string) {
    if (wrapWith === '[]') {
      return `[${value}]`;
    }

    if (wrapWith === '{}') {
      return `{${value}}`;
    }

    if (wrapWith === 'none') {
      return value;
    }

    throw new Error(
      `The first argument ${wrapWith} is not valid. Valid options include: "[]", "{}", and "none"`
    );
  }

  private formatPrefix(options: PrefixOptions | undefined) {
    if (!options) {
      return this.prefix;
    }

    const { action, value, wrapWith } = options;

    if (action === 'replace') {
      return this.wrapValue(wrapWith ?? '[]', value);
    }

    const { delimiter = '-' } = options;

    if (action === 'append') {
      return `${this.wrapValue(
        wrapWith?.originalPrefix ?? '[]',
        this.prefix
      )}${delimiter}${this.wrapValue(
        wrapWith?.addedPrefix ?? '[]',
        value
      )}`.trim();
    }

    if (action === 'prepend') {
      return `${this.wrapValue(
        wrapWith?.addedPrefix ?? '[]',
        value
      )}${delimiter}${this.wrapValue(
        wrapWith?.originalPrefix ?? '[]',
        this.prefix
      )}`.trim();
    }

    return this.prefix;
  }

  private resolveMessage(message: LogMessage) {
    if (typeof message === 'string') {
      return message;
    }

    try {
      return message();
    } catch (error) {
      // Values such as a `BigInt` can't be serialized, and logging must not break the caller.
      return `Unable to create the log message: ${String(error)}`;
    }
  }

  private formatMessage(
    level: LogLevel,
    message: LogMessage,
    options?: BaseLogOptions
  ) {
    const {
      includeTimestamp = this.includeTimestamp,
      prefix,
      logLevelOptions,
    } = options ?? {};
    const formattedPrefix = this.formatPrefix(prefix);
    const formattedLogLevel = this.wrapValue(
      logLevelOptions?.wrapWith ?? '[]',
      (logLevelOptions?.level ?? level).toUpperCase()
    );
    const formattedMessage = `${formattedPrefix} ${formattedLogLevel} ${this.resolveMessage(message)}`;

    if (includeTimestamp) {
      const timestamp = new Date().toISOString();

      return `[${timestamp}] ${formattedMessage}`;
    }

    return formattedMessage;
  }

  info(message: LogMessage, options?: BaseLogOptions) {
    if (!this.debug) {
      return;
    }

    console.info(this.formatMessage('info', message, options));
  }

  warn(message: LogMessage, options?: BaseLogOptions) {
    if (!this.debug) {
      return;
    }

    console.warn(this.formatMessage('warn', message, options));
  }

  error(message: LogMessage, options?: BaseLogOptions): void;
  error(message: LogMessage, options?: ErrorLogOptions): never;
  error(message: LogMessage, options?: ErrorLogOptions) {
    if (!this.debug) {
      return;
    }

    const formatted = this.formatMessage('error', message, options);

    console.error(formatted);

    const throwOnError = options?.throw ?? this.throwOnError;

    if (throwOnError) {
      throw new Error(formatted);
    }
  }
}
