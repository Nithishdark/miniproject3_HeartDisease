const URL = import.meta.env.VITE_API_URL || 'http://127.0.0.1:5000'
export async function predict(payload) {
  const res = await fetch(`${URL}/api/predict`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) })
    .catch(() => { throw new Error('Cannot reach the server. Is Flask running?') })
  const data = await res.json().catch(() => ({}))
  if (!res.ok || !data.success) throw new Error([data.message || 'Request failed.', ...Object.entries(data.errors || {}).map(([k, v]) => `${k}: ${v}`)].join(' '))
  return data
}
