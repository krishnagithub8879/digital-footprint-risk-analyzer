import api from './api'

export const triggerScan   = (email)  => api.post('/scan',        { email })
export const getScanResult = (jobId)  => api.get(`/scan/${jobId}`)
