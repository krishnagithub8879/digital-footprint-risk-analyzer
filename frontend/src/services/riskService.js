import api from './api'

export const getRiskScore  = ()  => api.get('/risk/score')
export const getRiskReport = ()  => api.get('/risk/report')
export const getAlerts     = ()  => api.get('/risk/alerts')
export const getDarkWeb    = ()  => api.get('/risk/darkweb')
