export const SITE_CONFIG = {
  name: 'Redakt',
  tagline: 'Local PII Scrubber for CSV, Excel & Text',
  contactEmail: 'contactredakt@gmail.com',
  checkoutUrls: {
    solo: '#pricing',
    smallTeam: '#pricing',
    team: '#pricing',
    business: '#pricing',
    enterprise: '#pricing',
  },
  pricing: {
    solo: {
      price: '$25',
      label: 'one-time · 1 activation',
    },
    smallTeam: {
      price: '$100',
      label: 'one-time · up to 5 activations',
    },
    team: {
      price: '$250',
      label: 'one-time · up to 15 activations',
    },
    business: {
      price: '$600',
      label: 'one-time · up to 50 activations',
    },
    enterprise: {
      price: '$1,500',
      label: 'one-time · unlimited seats',
    },
  },
} as const;
