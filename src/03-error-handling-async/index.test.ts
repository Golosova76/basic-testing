// Uncomment the code below and write your tests
// import { throwError, throwCustomError, resolveValue, MyAwesomeError, rejectCustomError } from './index';

import {
  MyAwesomeError,
  rejectCustomError,
  resolveValue,
  throwCustomError,
  throwError,
} from './index';

describe('resolveValue', () => {
  // зарезолвить переданное значение
  test('should resolve provided value', async () => {
    await expect(resolveValue(42)).resolves.toBe(42);
  });
});

describe('throwError', () => {
  // бросать ошибку с переданным сообщением
  test('should throw error with provided message', () => {
    expect(() => throwError('Test')).toThrow('Test');
  });

  // бросать ошибку с сообщением по умолчанию, если сообщение не передано
  test('should throw error with default message if message is not provided', () => {
    expect(() => throwError()).toThrow('Oops!');
  });
});

describe('throwCustomError', () => {
  // бросать кастомную ошибку
  test('should throw custom error', () => {
    expect(() => throwCustomError()).toThrow(MyAwesomeError);
  });
});

describe('rejectCustomError', () => {
  // отклонять промис кастомной ошибкой
  test('should reject custom error', async () => {
    await expect(rejectCustomError()).rejects.toBeInstanceOf(MyAwesomeError);
    await expect(rejectCustomError()).rejects.toHaveProperty(
      'message',
      'This is my awesome custom error!',
    );
  });
});
