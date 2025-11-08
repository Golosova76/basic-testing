import { simpleCalculator, Action } from './index';

const testCases = [
  { a: 3, b: 2, action: Action.Add, expected: 5 },
  { a: 5, b: 2, action: Action.Subtract, expected: 3 },
  { a: 4, b: 3, action: Action.Multiply, expected: 12 },
  { a: 8, b: 2, action: Action.Divide, expected: 4 },
  { a: 2, b: 3, action: Action.Exponentiate, expected: 8 },
  { a: 13, b: 10, action: Action.Exponentiate, expected: 137858491849 },
];

const invalidCases = [
  { a: 2, b: 3, action: '?' },
  { a: '2', b: 3, action: Action.Add },
  { a: 13, b: 10, action: 'INVALID_ACTION' },
];

describe('simpleCalculator', () => {
  test.each(testCases)(
    'returns ${expected} for action=$action with a=$a, b=$b',
    ({ a, b, action, expected }) => {
      expect(simpleCalculator({ a, b, action })).toBe(expected);
    },
  );

  test.each(invalidCases)(
    'returns null for invalid input a=$a, b=$b, action=$action',
    ({ a, b, action }) => {
      expect(simpleCalculator({ a, b, action })).toBeNull();
    },
  );
});
