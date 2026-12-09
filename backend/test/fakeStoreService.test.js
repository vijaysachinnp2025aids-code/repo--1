const { getProducts } = require('../services/fakeStoreService')

describe('Fake Store API product catalog', () => {
  afterEach(() => {
    jest.restoreAllMocks()
  })

  test('fetches and maps the full product catalog', async () => {
    const apiProducts = Array.from({ length: 5 }, (_, index) => ({
      id: index + 1,
      title: `Product ${index + 1}`,
      category: 'electronics',
      description: 'A product',
      price: 10,
      image: `https://example.com/${index + 1}.jpg`,
      rating: { rate: 4, count: 10 },
    }))
    const fetchMock = jest.spyOn(global, 'fetch').mockResolvedValue({
      ok: true,
      json: async () => apiProducts,
    })

    const products = await getProducts()

    expect(fetchMock.mock.calls[0][0]).toBe('https://fakestoreapi.com/products')
    expect(products).toHaveLength(5)
    expect(products[0]).toMatchObject({
      id: '1',
      name: 'Product 1',
      category: 'electronics',
      price: 10,
    })
  })
})
