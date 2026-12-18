import type { DateStyle, FormatCurrencyInput } from '../interfaces/index.js';

type DateInput = string | number | Date;
type DateStyleFn = (value: DateInput) => string | number;

const DATE_STYLE_FUNCTIONS: Record<DateStyle, DateStyleFn> = {
  date: (value) => toValidDate(value).toISOString().split('T')[0],
  iso: (value) => toValidDate(value).toISOString(),
  unix: (value) => Math.floor(toValidDate(value).getTime()),
  utc: (value) => toValidDate(value).toUTCString()
};

function toValidDate(value: DateInput): Date {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    throw new Error(`Unable to parse "${String(value)}" as a date!`);
  }
  return date;
}

function toFiniteNumber(value: unknown, context: string): number {
  if (typeof value === 'number') {
    if (Number.isFinite(value)) return value;
    throw new Error(
      `Unable to convert "${String(value)}" to a ${context}: expected a finite number!`
    );
  }

  if (typeof value === 'string') {
    const trimmed = value.trim();
    if (trimmed === '') {
      throw new Error(`Unable to convert "${value}" to a ${context}: expected a non-empty string!`);
    }
    const parsed = Number(trimmed);
    if (Number.isFinite(parsed)) return parsed;
    throw new Error(`Unable to convert "${value}" to a ${context}: expected a numeric string!`);
  }

  throw new Error(
    `Unable to convert value "${String(value)}" of type "${typeof value}" to a ${context}!`
  );
}

function validatePrecision(precision: number): number {
  if (!Number.isInteger(precision) || precision < 0 || precision > 100) {
    throw new RangeError(`Precision must be an integer between 0 and 100, got "${precision}"!`);
  }
  return precision;
}

function stripDiacritics(value: string): string {
  return value.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
}

/**
 * @description MikroFormat helps you convert and format between different formats,
 * for example to JSON, to various types of dates, to currencies and numbers, or
 * different string casings.
 *
 * @example
 * import { MikroFormat } from 'mikroformat';
 *
 * const mikroformat = new MikroFormat();
 */
export class MikroFormat {
  private readonly defaultPrecision = 3;

  /**
   * @description Formats a value into a string.
   * Undefined or null values will become empty strings.
   * Plain objects (including arrays) are serialized into a JSON string.
   *
   * @example
   * mikroformat.toString(123); // "123"
   * mikroformat.toString({ abc: 123, foo: { bar: 'qwerty' } }; // '{"abc":123,"foo":{"bar":"qwerty"}}'
   */
  public toString(value: unknown): string {
    if (value === undefined || value === null) return '';
    if (typeof value === 'object') {
      const proto = Object.getPrototypeOf(value);
      if (Array.isArray(value) || proto === Object.prototype || proto === null) {
        return JSON.stringify(value);
      }
    }

    return value.toString();
  }

  /**
   * @description Formats a number or string as a whole integer, rounding to the nearest integer.
   *
   * @example
   * mikroformat.toInteger(123.123); // 123
   */
  public toInteger(value: number | string): number {
    const num = toFiniteNumber(value, 'integer');
    return Math.round(num);
  }

  /**
   * @description Formats a number or string as a decimal number.
   * You may provide a desired level of precision for the decimals.
   *
   * @example
   * mikroformat.toDecimal(123.129631586528, 8); // 123.12963159
   */
  public toDecimal(value: number | string, precision?: number): number {
    const num = toFiniteNumber(value, 'decimal number');
    const effectivePrecision = validatePrecision(precision ?? this.defaultPrecision);
    return parseFloat(num.toFixed(effectivePrecision));
  }

  /**
   * @description Converts a value into a boolean true or false.
   * The strings "true" and "false" (case-insensitive, surrounding whitespace ignored)
   * are converted to their boolean counterparts; anything else is truthy-checked.
   *
   * @example
   * mikroformat.toBoolean('false'); // false
   */
  public toBoolean(value: unknown): boolean {
    if (typeof value === 'string') {
      const normalized = value.trim().toLowerCase();
      if (normalized === 'true') return true;
      if (normalized === 'false') return false;
    }

    return !!value;
  }

  /**
   * @description Formats a number or string into a percentage representation (string).
   * You may provide a desired level of precision for the decimals.
   *
   * @example
   * mikroformat.toPercent(24.29179797432987, 3); // "24.292%"
   */
  public toPercent(value: number | string, precision?: number): string {
    const fixedValue = this.toDecimal(value, precision);
    return `${fixedValue}%`;
  }

  /**
   * @description Formats a string into a slugified representation, i.e. `hello-world`.
   * Diacritics are stripped and the slug never starts or ends with a separator.
   *
   * @example
   * mikroformat.toSlug('Hello World'); // "hello-world"
   */
  public toSlug(value: number | string): string {
    return stripDiacritics(value.toString())
      .toLowerCase()
      .replace(/[\s_]+/g, '-')
      .replace(/[^a-z0-9-]/g, '')
      .replace(/-+/g, '-')
      .replace(/^-+|-+$/g, '');
  }

  /**
   * @description Formats a string into a camel-case representation, i.e. `helloWorld`.
   * Any non-alphanumeric character (spaces, dashes, underscores, punctuation) acts as a word separator.
   *
   * @example
   * mikroformat.toCamelCase('hello world'); // "helloWorld"
   */
  public toCamelCase(value: string): string {
    const camel = stripDiacritics(value.trim()).replace(
      /[^a-zA-Z0-9]+([a-zA-Z0-9])/g,
      (_, char: string) => char.toUpperCase()
    );
    return camel.charAt(0).toLowerCase() + camel.slice(1);
  }

  /**
   * @description Formats a string into a snake-case representation, i.e. `hello_world`.
   * Camel-case word boundaries and non-alphanumeric characters act as separators,
   * and the result never starts or ends with an underscore.
   *
   * @example
   * mikroformat.toSnakeCase('Hello World'); // "hello_world"
   */
  public toSnakeCase(value: string): string {
    return stripDiacritics(value.toString())
      .replace(/([a-z0-9])([A-Z])/g, '$1_$2')
      .toLowerCase()
      .replace(/[\s-]+/g, '_')
      .replace(/[^a-z0-9_]/g, '')
      .replace(/_+/g, '_')
      .replace(/^_+|_+$/g, '');
  }

  /**
   * @description Formats a string into a title-case representation, i.e. `Hello World`.
   *
   * @example
   * mikroformat.toTitleCase('hello world'); // "Hello World"
   */
  public toTitleCase(value: string): string {
    return value
      .toString()
      .trim()
      .toLowerCase()
      .replace(/(^|\s)\S/g, (text) => text.toUpperCase());
  }

  /**
   * @description Outputs a currency string that is accurately formatted to the locale and currency provided.
   *
   * @example
   * mikroformat.toCurrency({ value: 24837.731, precision: 8, locale: 'sv-SE', currency: 'EUR' }); // "24 837,731 €"
   */
  public toCurrency(input: FormatCurrencyInput): string {
    const { value, locale, currency, precision } = input;

    const fixedValue = (() => {
      if (typeof value === 'number' || typeof value === 'bigint') {
        if (typeof value === 'number' && !Number.isFinite(value)) {
          throw new Error(
            `Unable to convert value "${value}" to a currency: expected a finite number!`
          );
        }
        return value;
      }
      if (typeof value === 'string') {
        const trimmed = value.trim();
        const parsed = trimmed === '' ? NaN : Number(trimmed);
        if (Number.isFinite(parsed)) return parsed;
        throw new Error(
          `Unable to convert value "${value}" of type "string" to a currency: expected a numeric string!`
        );
      }
      throw new Error(
        `Unable to convert value "${String(value)}" of type "${typeof value}" to a currency!`
      );
    })();

    const effectivePrecision = precision ?? this.defaultPrecision;
    if (
      !Number.isInteger(effectivePrecision) ||
      effectivePrecision < 1 ||
      effectivePrecision > 21
    ) {
      throw new RangeError(
        `Currency precision must be an integer between 1 and 21, got "${effectivePrecision}"!`
      );
    }

    return new Intl.NumberFormat(locale, {
      style: 'currency',
      currency,
      maximumSignificantDigits: effectivePrecision
    })
      .format(fixedValue)
      .replace(/[\u00A0\u202F]/g, ' '); // Fixes non-standard spaces (incl. narrow no-break space)
  }

  /**
   * @description Formats a string (JSON) into an object representation.
   * Returns `undefined` (and warns) if the value cannot be parsed as JSON.
   *
   * @example
   * mikroformat.toJSON('{"abc":123,"foo":{"bar":"qwerty"}}'); // { abc: 123, foo: { bar: 'qwerty' } }
   */
  public toJSON(value: string) {
    try {
      return JSON.parse(value);
    } catch {
      console.warn(`Provided value "${value}" is not convertible to a JSON representation!`);
    }
  }

  /**
   * @description Converts one type of date into another.
   * The available styles are:
   * - `date`: A basic `YYYY-MM-DD` format, e.g. `2024-02-29`
   * - `iso`: ISO-8601 format, e.g. `2024-03-13T13:02:40.000Z`
   * - `unix`: A Unix timestamp, e.g. `1710334960000`
   * - `utc`: Universal Time Coordinated (RFC 7231) format, e.g. `Wed, 13 Mar 2024 13:02:40 GMT`
   *
   * @example
   * mikroformat.toDate('2024-03-13T13:02:40.000Z', 'date'); // "2024-03-13"
   * mikroformat.toDate('2024-03-13', 'iso'); // "2024-03-13T00:00:00.000Z"
   * mikroformat.toDate('Wed, 13 Mar 2024 13:02:40 GMT', 'unix'); // 1710334960000
   * mikroformat.toDate(1710334960000, 'utc'); // "Wed, 13 Mar 2024 13:02:40 GMT"
   */
  public toDate(value: DateInput, style: DateStyle): string | number {
    const fn = DATE_STYLE_FUNCTIONS[style];
    if (!fn) {
      throw new Error(
        `Unknown date style "${style}"! Expected one of: ${Object.keys(DATE_STYLE_FUNCTIONS).join(', ')}.`
      );
    }

    return fn(value);
  }

  /**
   * @description Returns an input as a normalized value, for example, mapping `true` to `Is employee`.
   *
   * String, number, and boolean patterns are matched by exact (string-coerced) equality.
   * Regular expression patterns are tested against the string-coerced input.
   *
   * Optionally, the `noMatchHandling` parameter may be set to either `keep` (default) or `drop`:
   * `keep` will return the input value if no match is found, while `drop` will return an empty string.
   *
   * Also optionally, a `replacementValue` may be set. If `noMatchHandling` is set to `keep`, then
   * any unmatched input will be replaced with the provided replacement value.
   *
   * @example
   * const schema = {
   *   'Is employee': ['true', true, 1, /^(yes|employee)$/],
   *   'Contractor': ['false', false, 0, /^(no|consultant)$/],
   * };
   *
   * // Use default noMatchHandling
   * mikroformat.toNormalized('yes', schema); // 'Is employee'
   * mikroformat.toNormalized(false, schema); // 'Contractor'
   *
   * // Use explicit noMatchHandling params
   * mikroformat.toNormalized(123, schema, 'keep'); // 123
   * mikroformat.toNormalized(123, schema, 'drop'); // ''
   *
   * // Setting a custom replacement value
   * mikroformat.toNormalized(123, schema, 'keep', 'Did not match'); // 'Did not match'
   */
  public toNormalized(
    value: unknown,
    schema: Record<string, (string | number | boolean | RegExp)[]>,
    noMatchHandling: 'keep' | 'drop' = 'keep',
    replacementValue?: string | number | boolean
  ) {
    const strValue = value?.toString() ?? '';

    for (const [normalizedValue, patterns] of Object.entries(schema)) {
      for (const pattern of patterns) {
        if (this.matchesNormalizePattern(pattern, strValue)) return normalizedValue;
      }
    }

    if (noMatchHandling === 'keep')
      return replacementValue !== undefined ? replacementValue : value;
    return '';
  }

  private matchesNormalizePattern(
    pattern: string | number | boolean | RegExp,
    strValue: string
  ): boolean {
    if (pattern instanceof RegExp) return pattern.test(strValue);
    return strValue === pattern.toString();
  }
}
