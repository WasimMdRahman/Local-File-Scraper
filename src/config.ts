export const SITE_CONFIG = {
  name: 'Redakt',
  tagline: 'Local PII Scrubber for CSV, Excel & Text',
  contactEmail: 'hello@redakt.local',
  checkoutUrls: {
    solo: '#pricing',
    team: '#pricing',
    company: '#pricing',
  },
  pricing: {
    solo: {
      price: '$19',
      regularPrice: '$29',
      label: 'one-time',
    },
    team: {
      price: '$149',
      label: 'one-time · up to 10 seats',
    },
    company: {
      price: '$499',
      label: 'one-time · unlimited seats',
    },
  },
} as const;
