import { create } from 'zustand'
import api from '../services/api'

const useRiskStore = create((set) => ({
  score:       0,
  level:       'Low',
  breaches:    0,
  darkWebHits: 0,
  dataPoints:  0,
  lastScan:    null,
  reasons:     [],
  alerts:      [],
  recommendations: [],
  trendData:   [],
  radarData:   [],
  loading:     false,
  loaded:      false,

  // Default mock radar data (shown until first scan)
  radarData: [
    { subject: 'Breaches',  value: 0 },
    { subject: 'Social',    value: 0 },
    { subject: 'Dark Web',  value: 0 },
    { subject: 'Passwords', value: 0 },
    { subject: 'Metadata',  value: 0 },
    { subject: 'Location',  value: 0 },
  ],

  fetchRiskData: async () => {
    set({ loading: true })
    try {
      // Fetch score + alerts + recommendations in parallel
      const [scoreRes, alertsRes, recsRes] = await Promise.all([
        api.get('/risk/score'),
        api.get('/risk/alerts'),
        api.get('/risk/recommendations'),
      ])

      const s = scoreRes.data
      const a = alertsRes.data
      const r = recsRes.data

      // Build radar data from reasons
      const reasons = Array.isArray(s.reasons) ? s.reasons : []

      const radarData = [
        { subject: 'Breaches',  value: reasons.find(r => r.label === 'Data leaks')?.value      || 0 },
        { subject: 'Social',    value: reasons.find(r => r.label === 'Social exposure')?.value  || 0 },
        { subject: 'Dark Web',  value: reasons.find(r => r.label === 'Dark web hits')?.value    || 0 },
        { subject: 'Passwords', value: reasons.find(r => r.label === 'Weak passwords')?.value   || 0 },
        { subject: 'Metadata',  value: 40 },
        { subject: 'Location',  value: reasons.find(r => r.label === 'Location data')?.value    || 0 },
      ]

      // Format lastScan time
      let lastScan = 'Never'
      if (s.lastScan) {
        const diff = Date.now() - new Date(s.lastScan).getTime()
        const mins = Math.floor(diff / 60000)
        const hrs  = Math.floor(diff / 3600000)
        const days = Math.floor(diff / 86400000)
        lastScan = days > 0 ? `${days} day${days > 1 ? 's' : ''} ago` :
                   hrs  > 0 ? `${hrs} hour${hrs > 1 ? 's' : ''} ago` :
                   mins > 0 ? `${mins} min${mins > 1 ? 's' : ''} ago` : 'Just now'
      }

      set({
        score:           s.score       || 0,
        level:           s.level       || 'Low',
        breaches:        s.breaches    || 0,
        darkWebHits:     s.darkWebHits || 0,
        dataPoints:      s.dataPoints  || 0,
        lastScan,
        reasons,
        trendData:       Array.isArray(s.trendData)        ? s.trendData        : [],
        alerts:          Array.isArray(a.alerts)           ? a.alerts           : [],
        recommendations: Array.isArray(r.recommendations)  ? r.recommendations  : [],
        radarData,
        loading: false,
        loaded:  true,
      })
    } catch (err) {
      console.error('Failed to fetch risk data:', err)
      set({ loading: false })
    }
  },

  setRiskData: (data) => set(data),
}))

export default useRiskStore