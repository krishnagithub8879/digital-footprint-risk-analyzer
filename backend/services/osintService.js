// OSINT Collector Service
// In production: integrate real APIs like HaveIBeenPwned, Shodan, Hunter.io
// For now: returns realistic mock data that simulates real OSINT collection

const collectOSINT = async (email) => {
  // Simulate API delay
  await new Promise(r => setTimeout(r, 500))

  const domain    = email.split('@')[1]
  const username  = email.split('@')[0]

  return {
    email,
    domain,
    username,

    // Breach data (normally from HaveIBeenPwned API)
    breaches: [
      { name: 'LinkedIn',  date: '2021-06-22', dataClasses: ['Email', 'Phone', 'Password'],   pwn: 700000000 },
      { name: 'Adobe',     date: '2013-10-04', dataClasses: ['Email', 'Password hash'],        pwn: 153000000 },
      { name: 'Dropbox',   date: '2012-07-01', dataClasses: ['Email', 'Password hash'],        pwn: 68648009  },
      { name: 'Canva',     date: '2019-05-24', dataClasses: ['Email', 'Username', 'Location'], pwn: 137272116 },
    ],

    // Paste site exposure
    pastes: [
      { source: 'Pastebin', date: '2023-11-15', emailCount: 1500 },
      { source: 'Ghostbin', date: '2023-08-03', emailCount: 800  },
    ],

    // Social media footprint
    socialProfiles: [
      { platform: 'LinkedIn',  url: `https://linkedin.com/in/${username}`,  public: true  },
      { platform: 'Twitter',   url: `https://twitter.com/${username}`,      public: true  },
      { platform: 'GitHub',    url: `https://github.com/${username}`,       public: true  },
      { platform: 'Instagram', url: `https://instagram.com/${username}`,    public: false },
    ],

    // DNS & domain info
    domainInfo: {
      domain,
      mxRecords:   true,
      spf:         true,
      dmarc:       false,
      registrar:   'GoDaddy',
    },

    // Metadata
    dataPoints: Math.floor(Math.random() * 100) + 150,
  }
}

module.exports = { collectOSINT }
