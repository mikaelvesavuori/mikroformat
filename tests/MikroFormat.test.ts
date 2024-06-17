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

  test('It should format undefined as a string', () => {
    const expected = '';

    //@ts-ignore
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
});

describe('It should handle camel-casing', () => {
  test('It should format a string as camel case', () => {
    const expected = 'helloWorld';

    const result = format.toCamelCase('hello world');

    expect(result).toBe(expected);
  });
});

describe('It should handle snake-casing', () => {
  test('It should format a string as snake case', () => {
    const expected = 'hello_world';

    const result = format.toSnakeCase('Hello World');

    expect(result).toBe(expected);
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
      // @ts-ignore
      format.toInteger({ value: {} });
    }).toThrow();
  });

  test('It should throw an error if formatting an object as an decimal', () => {
    expect(() => {
      // @ts-ignore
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
      //@ts-ignore
      format.toCurrency(input);
    }).toThrow();
  });

  test('It should throw an error if attempting to use a non-existing date function', () => {
    expect(() => {
      // @ts-ignore
      format.toDate('Wed, 13 Mar 2024 13:02:40 GMT', 'asdf');
    }).toThrow();
  });

  test('It should not format into JSON what cannot be represented as JSON', () => {
    const expected = undefined;

    // @ts-ignore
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
