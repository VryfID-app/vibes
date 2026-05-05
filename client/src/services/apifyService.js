// Fetches NYC apartment listings from our own /api/listings server route,
// which uses Tavily (with include_images: true) to find real listings.
// Falls back to FALLBACK_LISTINGS if the server returns nothing or errors.

const FALLBACK_LISTINGS = [
  {
    address: '245 W 10th St, New York, NY 10014',
    price: '$3,800/mo',
    beds: '1bd',
    baths: '1ba',
    imageUrl:
      'https://images.unsplash.com/photo-1555636222-cae831e670b3?w=600&auto=format&fit=crop',
    sourceUrl: 'https://streeteasy.com',
    source: 'StreetEasy',
  },
  {
    address: '88 Ludlow St, New York, NY 10002',
    price: '$2,950/mo',
    beds: 'Studio',
    baths: '1ba',
    imageUrl:
      'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?w=600&auto=format&fit=crop',
    sourceUrl: 'https://streeteasy.com',
    source: 'StreetEasy',
  },
  {
    address: '412 W 48th St, New York, NY 10036',
    price: '$4,200/mo',
    beds: '2bd',
    baths: '1ba',
    imageUrl:
      'https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?w=600&auto=format&fit=crop',
    sourceUrl: 'https://zillow.com',
    source: 'Zillow',
  },
];

export async function fetchListings(preferences) {
  try {
    const res = await fetch('/api/listings', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ preferences }),
    });

    if (!res.ok) {
      console.warn('[listings] Server responded', res.status, '— using fallback');
      return FALLBACK_LISTINGS;
    }

    const data = await res.json();
    const listings = Array.isArray(data.listings) ? data.listings : [];

    if (listings.length === 0) {
      console.warn('[listings] Server returned 0 listings — using fallback');
      return FALLBACK_LISTINGS;
    }

    return listings;
  } catch (err) {
    console.warn('[listings] Fetch failed:', err.message, '— using fallback');
    return FALLBACK_LISTINGS;
  }
}
