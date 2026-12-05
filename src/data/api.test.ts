import { ApiError, createMockApi } from './api';

const fast = { minLatencyMs: 0, maxLatencyMs: 0 };

describe('mock API', () => {
  it('returns products for a query', async () => {
    const api = createMockApi({ ...fast, failureRate: 0 });
    const result = await api.getProducts({ categoryIds: ['footwear'] });
    expect(result.length).toBeGreaterThan(0);
  });

  it('returns copies so callers cannot mutate server data', async () => {
    const api = createMockApi({ ...fast, failureRate: 0 });
    const first = await api.getProduct('yaba-runner');
    first.name = 'Changed';
    const second = await api.getProduct('yaba-runner');
    expect(second.name).toBe('Yaba Runner');
  });

  it('throws a 404 ApiError for unknown products', async () => {
    const api = createMockApi({ ...fast, failureRate: 0 });
    await expect(api.getProduct('nope')).rejects.toMatchObject({ name: 'ApiError', status: 404 });
  });

  it('simulates transient failures on reads', async () => {
    const api = createMockApi({ ...fast, failureRate: 1 });
    await expect(api.getCategories()).rejects.toBeInstanceOf(ApiError);
  });

  it('never randomly fails when placing an order', async () => {
    const api = createMockApi({ ...fast, failureRate: 1 });
    const result = await api.placeOrder({
      lineCount: 1,
      totalKobo: 100,
      address: { id: 'a', fullName: 'Ada Obi', phone: '08031234567', street: '1 Allen Avenue', city: 'Ikeja', state: 'Lagos' },
      deliveryMethodId: 'standard',
      payment: { method: 'pay-on-delivery' },
    });
    expect(result.orderId).toMatch(/^KR-\d{6}$/);
  });
});
