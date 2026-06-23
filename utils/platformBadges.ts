export const PLATFORM_BADGE: Record<string, { label: string; className: string }> = {
  slack:     { label: 'Slack',   className: 'bg-purple-50 text-purple-600 border-purple-200' },
  teams:     { label: 'Teams',   className: 'bg-blue-50 text-blue-600 border-blue-200' },
  google:    { label: 'Google',  className: 'bg-green-50 text-green-600 border-green-200' },
  simulated: { label: 'Demo',    className: 'bg-slate-100 text-slate-500 border-slate-200' },
}

export const PLATFORM_COLOR: Record<string, string> = {
  slack:  'text-purple-400',
  teams:  'text-blue-400',
  google: 'text-green-400',
}
