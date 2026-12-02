const products = [
  {
    id: 'studio-pro-headphones',
    name: 'Studio Pro Wireless Headphones',
    category: 'Audio',
    price: 249,
    currency: 'USD',
    rating: 4.9,
    reviewCount: 328,
    description:
      'A quieter world, a richer sound. Studio-grade audio and all-day comfort, thoughtfully crafted for wherever your day takes you.',
    images: [
      'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=1200&q=85',
      'https://images.unsplash.com/photo-1546435770-a3e426bf472b?auto=format&fit=crop&w=1200&q=85',
      'https://images.unsplash.com/photo-1484704849700-f032a568e944?auto=format&fit=crop&w=1200&q=85',
    ],
    colors: [
      { name: 'Stone', hex: '#d8d1c4' },
      { name: 'Olive', hex: '#6f7861' },
      { name: 'Midnight', hex: '#333735' },
    ],
    features: [
      'Adaptive noise cancellation that lets the outside world fade away.',
      'Up to 40 hours of listening, with a quick charge for the moments in between.',
      'Precision-tuned drivers bring every detail into focus.',
    ],
  },
]

module.exports = products
