export const PLATFORM_BADGE: Record<string, { label: string; className: string }> = {
  slack:     { label: '#', className: 'bg-purple-900/40 text-purple-300 border-purple-700' },
  teams:     { label: 'T', className: 'bg-blue-900/40 text-blue-300 border-blue-700' },
  google:    { label: 'G', className: 'bg-green-900/40 text-green-300 border-green-700' },
  simulated: { label: '~', className: 'bg-slate-700 text-slate-400 border-slate-600' },
}

export const PLATFORM_COLOR: Record<string, string> = {
  slack:  'text-purple-400',
  teams:  'text-blue-400',
  google: 'text-green-400',
}
