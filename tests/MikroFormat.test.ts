import { test, expect, describe } from 'vitest';

import { MikroFormat } from '../src/domain/MikroFormat.js';

const format = new MikroFormat();

/**
 * POSITIVE TESTS
 */
describe('It should handle strings', () => {
  test('It should keep a string as a string', () => {
    const expected = '123';

    const result = format.toString('123');

    expect(result).toBe(expected);
  });

  test('It should format a number as a string', () => {
    const expected = '123';

    const result = format.toString(123);

    expect(result).toBe(expected);
  });

  test('It should format JSON to a string', () => {
    const expected = '{"abc":123,"foo":{"bar":"qwerty"}}';

    const result = format.toString({
      abc: 123,
      foo: { bar: 'qwerty' }
    });

    expect(result).toBe(expected);
  });

  test('It should format an array as a JSON string', () => {
    const expected = '[1,2,3]';

    const result = format.toString([1, 2, 3] as unknown as Record<string, any>);

    expect(result).toBe(expected);
  });

  test('It should format a null-prototype object as a JSON string', () => {
    const expected = '{"abc":123}';
    const value = Object.create(null);
    value.abc = 123;

    const result = format.toString(value);

    expect(result).toBe(expected);
  });

  test('It should format undefined as a string', () => {
    const expected = '';

    const result = format.toString(undefined);

    expect(result).toBe(expected);
  });
});

describe('It should handle integers', () => {
  test('It should format a number-type decimal number as an integer', () => {
    const expected = 123;

    const result = format.toInteger(123.123);

    expect(result).toBe(expected);
  });

  test('It should format a string-type decimal number as an integer', () => {
    const expected = 123;

    const result = format.toInteger('123.123');

    expect(result).toBe(expected);
  });

  test('It should round string-type values like number-type values', () => {
    const expected = 124;

    const result = format.toInteger('123.9');

    expect(result).toBe(expected);
  });

  test('It should throw an error if formatting a non-numeric string as an integer', () => {
    expect(() => format.toInteger('not-a-number')).toThrow();
  });

  test('It should throw an error if formatting an empty string as an integer', () => {
    expect(() => format.toInteger('')).toThrow();
  });

  test('It should throw an error if formatting NaN as an integer', () => {
    expect(() => format.toInteger(NaN)).toThrow();
  });

  test('It should throw an error if formatting Infinity as an integer', () => {
    expect(() => format.toInteger(Infinity)).toThrow();
  });
});

describe('It should handle decimals', () => {
  test('It should format a number-type integer as a decimal number', () => {
    const expected = 123.0;

    const result = format.toDecimal(123);

    expect(result).toBe(expected);
  });

  test('It should format a high-precision number-type integer as a lower-precision decimal number', () => {
    const expected = 123.12963159;

    const result = format.toDecimal(123.129631586528, 8);

    expect(result).toBe(expected);
  });

  test('It should format a string-type integer as a decimal number', () => {
    const expected = 123.0;

    const result = format.toDecimal('123');

    expect(result).toBe(expected);
  });

  test('It should respect a precision of zero', () => {
    const expected = 123.0;

    const result = format.toDecimal(123.456, 0);

    expect(result).toBe(expected);
  });

  test('It should throw an error if formatting a non-numeric string as a decimal', () => {
    expect(() => format.toDecimal('not-a-number')).toThrow();
  });

  test('It should throw an error if formatting an empty string as a decimal', () => {
    expect(() => format.toDecimal('   ')).toThrow();
  });

  test('It should throw an error if formatting NaN as a decimal', () => {
    expect(() => format.toDecimal(NaN)).toThrow();
  });

  test('It should throw an error if the precision is invalid', () => {
    expect(() => format.toDecimal(123.456, 2.5)).toThrow(RangeError);
    expect(() => format.toDecimal(123.456, -1)).toThrow(RangeError);
    expect(() => format.toDecimal(123.456, 101)).toThrow(RangeError);
  });
});

describe('It should handle booleans', () => {
  test('It should format a string-type false as a boolean false', () => {
    const expected = false;

    const result = format.toBoolean('false');

    expect(result).toBe(expected);
  });

  test('It should format a string-type true as a boolean true', () => {
    const expected = true;

    const result = format.toBoolean('true');

    expect(result).toBe(expected);
  });

  test('It should format a numeric zero as a boolean false', () => {
    const expected = false;

    const result = format.toBoolean(0);

    expect(result).toBe(expected);
  });

  test('It should format a numeric one as a boolean true', () => {
    const expected = true;

    const result = format.toBoolean(2);

    expect(result).toBe(expected);
  });

  test('It should format case-insensitive and whitespace-padded strings correctly', () => {
    expect(format.toBoolean('FALSE')).toBe(false);
    expect(format.toBoolean('False')).toBe(false);
    expect(format.toBoolean('TRUE')).toBe(true);
    expect(format.toBoolean('  true  ')).toBe(true);
    expect(format.toBoolean('  false  ')).toBe(false);
  });
});

describe('It should handle percentages', () => {
  test('It should format a number as a percentage with low precision', () => {
    const expected = '24.292%';

    const result = format.toPercent(24.29179797432987, 3);

    expect(result).toBe(expected);
  });

  test('It should format a number as a percentage with high precision', () => {
    const expected = '24.2917979743%';

    const result = format.toPercent(24.29179797432987, 10);

    expect(result).toBe(expected);
  });
});

describe('It should handle currency formatting', () => {
  test('It should format a number as a currency', () => {
    const expected = '24 837,731 €';

    const result = format.toCurrency({
      value: 24837.731,
      precision: 8,
      locale: 'sv-SE',
      currency: 'EUR'
    });

    expect(result).toBe(expected);
  });

  test('It should use the default precision for currencies', () => {
    const expected = '24 800 €';

    const result = format.toCurrency({
      value: 24837.731,
      locale: 'sv-SE',
      currency: 'EUR'
    });

    expect(result).toBe(expected);
  });

  test('It should format a string-format number as a currency', () => {
    const expected = '24 837,731 €';

    const result = format.toCurrency({
      value: '24837.731',
      precision: 8,
      locale: 'sv-SE',
      currency: 'EUR'
    });

    expect(result).toBe(expected);
  });

  test('It should respect the provided currency rather than defaulting to EUR', () => {
    const result = format.toCurrency({
      value: 100,
      locale: 'en-US',
      currency: 'USD'
    });

    expect(result).toContain('$');
    expect(result).not.toContain('€');
  });

  test('It should format a bigint value as a currency', () => {
    const result = format.toCurrency({
      value: 1000n,
      locale: 'en-US',
      currency: 'USD'
    });

    expect(result).toContain('$');
  });

  test('It should throw an error if the currency value is not numeric', () => {
    expect(() =>
      format.toCurrency({ value: 'not-a-number', locale: 'sv-SE', currency: 'EUR' })
    ).toThrow();
    expect(() => format.toCurrency({ value: '', locale: 'sv-SE', currency: 'EUR' })).toThrow();
    expect(() => format.toCurrency({ value: NaN, locale: 'sv-SE', currency: 'EUR' })).toThrow();
    expect(() =>
      format.toCurrency({ value: Infinity, locale: 'sv-SE', currency: 'EUR' })
    ).toThrow();
  });

  test('It should throw an error if the currency precision is invalid', () => {
    expect(() =>
      format.toCurrency({ value: 100, precision: 0, locale: 'sv-SE', currency: 'EUR' })
    ).toThrow(RangeError);
    expect(() =>
      format.toCurrency({ value: 100, precision: 22, locale: 'sv-SE', currency: 'EUR' })
    ).toThrow(RangeError);
  });
});

describe('It should handle slugs', () => {
  test('It should format a string as a slug', () => {
    const expected = 'hello-world';

    const result = format.toSlug('Hello World');

    expect(result).toBe(expected);
  });

  test('It should format a number as a slug', () => {
    const expected = '198279187';

    const result = format.toSlug(198279187);

    expect(result).toBe(expected);
  });

  test('It should strip diacritics from slugs', () => {
    const expected = 'hello-world';

    const result = format.toSlug('Héllo Wörld');

    expect(result).toBe(expected);
  });

  test('It should not have leading or trailing separators in slugs', () => {
    const expected = 'hello-world';

    expect(format.toSlug('--hello-world--')).toBe(expected);
    expect(format.toSlug(' hello world ')).toBe(expected);
    expect(format.toSlug('hello - world')).toBe(expected);
  });
});

describe('It should handle camel-casing', () => {
  test('It should format a string as camel case', () => {
    const expected = 'helloWorld';

    const result = format.toCamelCase('hello world');

    expect(result).toBe(expected);
  });

  test('It should handle separators other than spaces as word boundaries', () => {
    expect(format.toCamelCase('hello-world')).toBe('helloWorld');
    expect(format.toCamelCase('hello_world')).toBe('helloWorld');
    expect(format.toCamelCase('Hello there!')).toBe('helloThere!');
  });

  test('It should ignore surrounding whitespace', () => {
    expect(format.toCamelCase('  hello world  ')).toBe('helloWorld');
  });
});

describe('It should handle snake-casing', () => {
  test('It should format a string as snake case', () => {
    const expected = 'hello_world';

    const result = format.toSnakeCase('Hello World');

    expect(result).toBe(expected);
  });

  test('It should split camel-case word boundaries', () => {
    expect(format.toSnakeCase('helloWorld')).toBe('hello_world');
    expect(format.toSnakeCase('HelloWorld')).toBe('hello_world');
  });

  test('It should strip diacritics and trim separators', () => {
    expect(format.toSnakeCase('--Héllo Wörld--')).toBe('hello_world');
  });
});

describe('It should handle title-casing', () => {
  test('It should format a string as title case', () => {
    const expected = 'Hello World';

    const result = format.toTitleCase('hello world');

    expect(result).toBe(expected);
  });
});

describe('It should handle formatting to a date', () => {
  test('It should format an ISO date to a YYYY-MM-DD date', () => {
    const expected = '2024-03-13';

    const result = format.toDate('2024-03-13T13:02:40.000Z', 'date');

    expect(result).toBe(expected);
  });

  test('It should format a UTC date to a YYYY-MM-DD date', () => {
    const expected = '2024-03-13';

    const result = format.toDate('Wed, 13 Mar 2024 13:02:40 GMT', 'date');

    expect(result).toBe(expected);
  });

  test('It should format a Unix timestamp to a YYYY-MM-DD date', () => {
    const expected = '2024-03-13';

    const result = format.toDate(1710334960000, 'date');

    expect(result).toBe(expected);
  });

  test('It should format a YYYY-MM-DD date to an ISO date', () => {
    const expected = '2024-03-13T00:00:00.000Z';

    const result = format.toDate('2024-03-13', 'iso');

    expect(result).toBe(expected);
  });

  test('It should format a UTC date to an ISO date', () => {
    const expected = '2024-03-13T13:02:40.000Z';

    const result = format.toDate('Wed, 13 Mar 2024 13:02:40 GMT', 'iso');

    expect(result).toBe(expected);
  });

  test('It should format a Unix timestamp to an ISO date', () => {
    const expected = '2024-03-13T13:02:40.000Z';

    const result = format.toDate(1710334960000, 'iso');

    expect(result).toBe(expected);
  });

  test('It should format a YYYY-MM-DD date to a UTC date', () => {
    const expected = 'Wed, 13 Mar 2024 00:00:00 GMT';

    const result = format.toDate('2024-03-13', 'utc');

    expect(result).toBe(expected);
  });

  test('It should format an ISO timestamp to a UTC date', () => {
    const expected = 'Wed, 13 Mar 2024 13:02:40 GMT';

    const result = format.toDate('2024-03-13T13:02:40.000Z', 'utc');

    expect(result).toBe(expected);
  });

  test('It should format a Unix timestamp to a UTC date', () => {
    const expected = 'Wed, 13 Mar 2024 13:02:40 GMT';

    const result = format.toDate(1710334960000, 'utc');

    expect(result).toBe(expected);
  });

  test('It should format a YYYY-MM-DD date to a Unix date', () => {
    const expected = 1710288000000;

    const result = format.toDate('2024-03-13', 'unix');

    expect(result).toBe(expected);
  });

  test('It should format an ISO date to a Unix date', () => {
    const expected = 1710334960000;

    const result = format.toDate('2024-03-13T13:02:40.000Z', 'unix');

    expect(result).toBe(expected);
  });

  test('It should format a UTC date to a Unix date', () => {
    const expected = 1710334960000;

    const result = format.toDate('Wed, 13 Mar 2024 13:02:40 GMT', 'unix');

    expect(result).toBe(expected);
  });
});

describe('It should handle JSON', () => {
  test('It should format a string into JSON', () => {
    const expected = {
      abc: 123,
      foo: { bar: 'qwerty' }
    };

    const result = format.toJSON('{"abc":123,"foo":{"bar":"qwerty"}}');

    expect(result).toMatchObject(expected);
  });
});

describe('It should handle normalization', () => {
  const normalizationSchema = {
    'Is employee': ['true', /^true$/],
    Contractor: ['false', /^false$/]
  };

  test('It should handle no input', () => {
    expect(format.toNormalized(null, normalizationSchema)).toBe(null);
  });

  test('It should not match string or number patterns as substrings', () => {
    const schema = { 'Forty Two': [42], 'Is employee': ['true'] };

    expect(format.toNormalized('142', schema)).toBe('142');
    expect(format.toNormalized('truestory', schema)).toBe('truestory');
    expect(format.toNormalized('a true b', schema)).toBe('a true b');
  });

  test('It should match number and boolean patterns by exact string equality', () => {
    const schema = { 'Forty Two': [42], Zero: [0], Yes: [true] };

    expect(format.toNormalized(42, schema)).toBe('Forty Two');
    expect(format.toNormalized('42', schema)).toBe('Forty Two');
    expect(format.toNormalized(0, schema)).toBe('Zero');
    expect(format.toNormalized('0', schema)).toBe('Zero');
    expect(format.toNormalized(true, schema)).toBe('Yes');
    expect(format.toNormalized('true', schema)).toBe('Yes');
  });

  test('It should not throw on string patterns containing regular expression characters', () => {
    const schema = { Group: ['foo(bar'] };

    expect(() => format.toNormalized('foo(bar', schema)).not.toThrow();
    expect(format.toNormalized('foo(bar', schema)).toBe('Group');
  });

  test('It should respect falsy replacement values', () => {
    expect(format.toNormalized('unknown', normalizationSchema, 'keep', 0)).toBe(0);
    expect(format.toNormalized('unknown', normalizationSchema, 'keep', false)).toBe(false);
    expect(format.toNormalized('unknown', normalizationSchema, 'keep', '')).toBe('');
  });

  test('It should ignore replacements when noMatchHandling is drop', () => {
    expect(format.toNormalized('unknown', normalizationSchema, 'drop', 'Did not match')).toBe('');
  });

  test('It should return normalized value for matching string pattern', () => {
    expect(format.toNormalized('true', normalizationSchema)).toBe('Is employee');
  });

  test('It should return normalized value for matching number pattern', () => {
    const schema = { 'Forty Two': [42, /^42$/], 'Fifty Five': [55, /^55$/] };
    expect(format.toNormalized(42, schema)).toBe('Forty Two');
  });

  test('It should return normalized value for matching boolean pattern', () => {
    const schema = { 'True Value': [true, /^true$/], 'False Value': [false, /^false$/] };
    expect(format.toNormalized(true, schema)).toBe('True Value');
  });

  test('It should return original value if no pattern matches and noMatchHandling is keep', () => {
    expect(format.toNormalized('unknown', normalizationSchema)).toBe('unknown');
  });

  test('It should return empty string if no pattern matches and noMatchHandling is drop', () => {
    expect(format.toNormalized('unknown', normalizationSchema, 'drop')).toBe('');
  });

  test('It should return a replacement value if one is set and noMatchHandling is keep', () => {
    const replacementValues = [true, 123, 'My replacement value'];

    replacementValues.forEach((replacementValue) => {
      expect(format.toNormalized('unknown', normalizationSchema, 'keep', replacementValue)).toBe(
        replacementValue
      );
    });
  });

  test('It should return an empty string if a replacement value if set and noMatchHandling is drop', () => {
    const replacementValues = [true, 123, 'My replacement value'];

    replacementValues.forEach((replacementValue) => {
      expect(format.toNormalized('unknown', normalizationSchema, 'drop', replacementValue)).toBe(
        ''
      );
    });
  });

  test('It should handle mixed patterns correctly', () => {
    const schema = {
      'Is employee': ['true', true, /^emp/i],
      Contractor: ['false', false, /^cont/i],
      'Special Case': ['special', /^special$/]
    };
    expect(format.toNormalized('true', schema)).toBe('Is employee');
    expect(format.toNormalized(true, schema)).toBe('Is employee');
    expect(format.toNormalized('emp123', schema)).toBe('Is employee');
    expect(format.toNormalized('false', schema)).toBe('Contractor');
    expect(format.toNormalized(false, schema)).toBe('Contractor');
    expect(format.toNormalized('cont456', schema)).toBe('Contractor');
    expect(format.toNormalized('special', schema)).toBe('Special Case');
  });
});

/**
 * NEGATIVE TESTS
 */
describe('It should handle negative test cases', () => {
  test('It should throw an error if formatting an object as an integer', () => {
    expect(() => {
      // @ts-expect-error - intentionally invalid input type
      format.toInteger({ value: {} });
    }).toThrow();
  });

  test('It should throw an error if formatting an object as an decimal', () => {
    expect(() => {
      // @ts-expect-error - intentionally invalid input type
      format.toDecimal({ value: {} });
    }).toThrow();
  });

  test('It should throw an error if formatting an object as a currency value', () => {
    expect(() => {
      const input = {
        value: {},
        precision: 8,
        locale: 'sv-SE',
        currency: 'EUR'
      };
      // @ts-expect-error - intentionally invalid input type
      format.toCurrency(input);
    }).toThrow();
  });

  test('It should throw an error if the date input cannot be parsed', () => {
    expect(() => format.toDate('not-a-date', 'date')).toThrow();
    expect(() => format.toDate('not-a-date', 'iso')).toThrow();
    expect(() => format.toDate('not-a-date', 'unix')).toThrow();
    expect(() => format.toDate('not-a-date', 'utc')).toThrow();
  });

  test('It should throw an error if attempting to use a non-existing date function', () => {
    expect(() => {
      // @ts-expect-error - intentionally invalid date style
      format.toDate('Wed, 13 Mar 2024 13:02:40 GMT', 'asdf');
    }).toThrow();
  });

  test('It should not format into JSON what cannot be represented as JSON', () => {
    const expected = undefined;

    // @ts-expect-error - intentionally invalid input type
    const result = format.toJSON({ alreadyJson: true });

    expect(result).toBe(expected);
  });

  test('It should get the non-normalized value when there is no match', () => {
    const schema = {
      'Is employee': ['true', true],
      Contractor: ['false', false]
    };

    const result1 = format.toNormalized('abc', schema);
    const result2 = format.toNormalized(1, schema);
    const result3 = format.toNormalized({}, schema);
    const result4 = format.toNormalized('IS EMPLOYEE', schema);

    expect(result1).toBe('abc');
    expect(result2).toBe(1);
    expect(result3).toMatchObject({});
    expect(result4).toBe('IS EMPLOYEE');
  });
});
