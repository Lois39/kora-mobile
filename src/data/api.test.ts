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
    const first = await api.getProduct('cage-runner');
    first.name = 'Changed';
    const second = await api.getProduct('cage-runner');
    expect(second.name).toBe('Cage Runner');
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
      totalCents: 100,
      address: { id: 'a', fullName: 'Maya Chen', phone: '(212) 555-0142', street: '120 Mercer Street', city: 'New York', state: 'New York', zip: '10012' },
      deliveryMethodId: 'standard',
      payment: { method: 'pay-later' },
    });
    expect(result.orderId).toMatch(/^KR-\d{6}$/);
  });
});
