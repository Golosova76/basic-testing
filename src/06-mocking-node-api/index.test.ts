const joinMock = jest.fn();
const existsSyncMock = jest.fn();
const readFileMock = jest.fn();

import { readFileAsynchronously, doStuffByTimeout, doStuffByInterval } from '.';

jest.mock('path', () => ({
  join: (...args: unknown[]) => joinMock(...args),
}));

jest.mock('fs', () => ({
  existsSync: (...args: unknown[]) => existsSyncMock(...args),
}));

jest.mock('fs/promises', () => ({
  readFile: (...args: unknown[]) => readFileMock(...args),
}));

describe('doStuffByTimeout', () => {
  beforeAll(() => {
    jest.useFakeTimers();
  });

  afterAll(() => {
    jest.useRealTimers();
  });

  // установить timeout с переданными колбэком и timeout
  test('should set timeout with provided callback and timeout', () => {
    const callback = jest.fn();
    const timeout = 1500;
    const spy = jest.spyOn(global, 'setTimeout');

    doStuffByTimeout(callback, timeout);

    expect(spy).toHaveBeenCalledTimes(1);
    expect(spy).toHaveBeenCalledWith(callback, timeout);
  });

  // вызвать колбэк только после истечения timeout
  test('should call callback only after timeout', () => {
    const callback = jest.fn();
    doStuffByTimeout(callback, 1000);

    jest.advanceTimersByTime(999);
    expect(callback).not.toHaveBeenCalled();

    jest.advanceTimersByTime(1);
    expect(callback).toHaveBeenCalledTimes(1);
  });
});

describe('doStuffByInterval', () => {
  beforeAll(() => {
    jest.useFakeTimers();
  });

  afterAll(() => {
    jest.useRealTimers();
  });

  // установить interval с переданными колбэком и timeout
  test('should set interval with provided callback and timeout', () => {
    const callback = jest.fn();
    const interval = 500;
    const spy = jest.spyOn(global, 'setInterval');

    doStuffByInterval(callback, interval);

    expect(spy).toHaveBeenCalledTimes(1);
    expect(spy).toHaveBeenCalledWith(callback, interval);
  });

  // многократно вызывать колбэк после нескольких интервалов
  test('should call callback multiple times after multiple intervals', () => {
    const callback = jest.fn();
    doStuffByInterval(callback, 1000);

    jest.advanceTimersByTime(999);
    expect(callback).toHaveBeenCalledTimes(0);

    jest.advanceTimersByTime(1);
    expect(callback).toHaveBeenCalledTimes(1);

    jest.advanceTimersByTime(2000); // ещё два интервала
    expect(callback).toHaveBeenCalledTimes(3);
  });
});

describe('readFileAsynchronously', () => {
  beforeEach(() => {
    // перед каждым тестом сбрасываем состояние моков
    jest.clearAllMocks();
  });
  // вызвать join с pathToFile
  test('should call join with pathToFile', async () => {
    joinMock.mockReturnValue('/fake/full/path.txt');

    existsSyncMock.mockReturnValue(true);
    readFileMock.mockResolvedValue(Buffer.from('content'));

    const pathToFile = 'data.txt';
    await readFileAsynchronously(pathToFile);

    expect(joinMock).toHaveBeenCalledTimes(1);
    expect(joinMock).toHaveBeenCalledWith(__dirname, pathToFile);
  });

  // вернуть null, если файл не существует
  test('should return null if file does not exist', async () => {
    joinMock.mockReturnValue('/fake/missing.txt');
    existsSyncMock.mockReturnValue(false);

    const result = await readFileAsynchronously('missing.txt');

    expect(result).toBeNull();
    expect(readFileMock).not.toHaveBeenCalled();
  });

  // вернуть содержимое файла, если файл существует
  test('should return file content if file exists', async () => {
    const fullPath = '/fake/existing.txt';
    const content = 'Hello, world!';

    joinMock.mockReturnValue(fullPath);
    existsSyncMock.mockReturnValue(true);
    readFileMock.mockResolvedValue(Buffer.from(content, 'utf8'));

    const result = await readFileAsynchronously('existing.txt');

    expect(readFileMock).toHaveBeenCalledWith(fullPath);
    expect(result).toBe(content);
  });
});
