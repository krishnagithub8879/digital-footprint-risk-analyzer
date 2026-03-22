// Dark Web Scanner Service
// In production: integrate with Torch API, dark web monitoring services,
// or services like DeHashed, IntelX

const scanDarkWeb = async (email) => {
  await new Promise(r => setTimeout(r, 400))

  // Mock dark web hits
  const hits = [
    {
      marketplace: 'BreachForums',
      date:        '2024-01-15',
      type:        'Email + Password',
      status:      'Active',
      risk:        'critical',
    },
    {
      marketplace: 'RaidForums archive',
      date:        '2023-08-22',
      type:        'Email + Phone',
      status:      'Archived',
      risk:        'critical',
    },
    {
      marketplace: 'Paste site',
      date:        '2023-11-03',
      type:        'Email only',
      status:      'Active',
      risk:        'warning',
    },
    {
      marketplace: 'Telegram dump',
      date:        '2024-02-28',
      type:        'Full PII bundle',
      status:      'Active',
      risk:        'critical',
    },
  ]

  return {
    email,
    totalHits:     hits.length,
    activeListings:hits.filter(h => h.status === 'Active').length,
    hits,
    lastDetected:  '2024-02-28',
  }
}

module.exports = { scanDarkWeb }
