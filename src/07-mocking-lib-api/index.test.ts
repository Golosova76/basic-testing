import axios from 'axios';
import { throttledGetDataFromApi } from './index';

// Мокаем axios и lodash
jest.mock('axios');
jest.mock('lodash', () => ({
  __esModule: true,
  throttle: jest.fn((callback: unknown) => callback),
}));

describe('throttledGetDataFromApi', () => {
  const mockAxiosGet = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();

    (axios.create as jest.Mock).mockReturnValue({
      get: mockAxiosGet,
    });
  });

  test('should create instance with provided base url', async () => {
    mockAxiosGet.mockResolvedValueOnce({ data: {} });

    await throttledGetDataFromApi('/posts');

    expect(axios.create).toHaveBeenCalledWith({
      baseURL: 'https://jsonplaceholder.typicode.com',
    });
  });

  test('should perform request to correct provided url', async () => {
    mockAxiosGet.mockResolvedValueOnce({ data: {} });

    await throttledGetDataFromApi('/users/1');

    expect(mockAxiosGet).toHaveBeenCalledWith('/users/1');
  });

  test('should return response data', async () => {
    const mockedResponseData = { id: 1, title: 'Mocked post' };
    mockAxiosGet.mockResolvedValueOnce({ data: mockedResponseData });

    await expect(throttledGetDataFromApi('/posts/1')).resolves.toEqual(
      mockedResponseData,
    );
  });
});
