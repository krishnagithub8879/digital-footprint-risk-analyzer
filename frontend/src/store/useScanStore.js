import { create } from 'zustand'

const useScanStore = create((set) => ({
  status: 'idle',
  progress: 0,
  currentStep: '',
  results: null,
  email: '',

  setEmail:    (email)           => set({ email }),
  setStatus:   (status)          => set({ status }),
  setProgress: (progress, step)  => set({ progress, currentStep: step }),
  setResults:  (results)         => set({ results, status: 'done' }),
  reset:       ()                => set({ status: 'idle', progress: 0, currentStep: '', results: null }),
}))

export default useScanStore
