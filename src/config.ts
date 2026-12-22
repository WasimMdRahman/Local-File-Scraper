export const SITE_CONFIG = {
  name: 'Redakt',
  tagline: 'Local PII Scrubber for CSV, Excel & Text',
  contactEmail: 'contactredakt@gmail.com',
  checkoutUrls: {
    solo: '#pricing',
    team: '#pricing',
    business: '#pricing',
    scale: '#pricing',
    enterprise: '#pricing',
  },
  pricing: {
    solo: {
      price: '$25',
      label: 'one-time · 1 activation',
    },
    team: {
      price: '$150',
      label: 'one-time · 2–10 activations',
    },
    business: {
      price: '$500',
      label: 'one-time · 11–50 activations',
    },
    scale: {
      price: '$1,000',
      label: 'one-time · 51–100 activations',
    },
    enterprise: {
      price: '$2,000',
      label: 'one-time · unlimited seats',
    },
  },
} as const;
