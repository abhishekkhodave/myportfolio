async function request(path, options) {
  const res = await fetch(`/api${path}`, options)
  if (!res.ok) {
    const error = new Error(`Request failed with status ${res.status}`)
    error.status = res.status
    throw error
  }
  return res.json()
}

export const getProfile = () => request('/profile')
export const getProjects = () => request('/projects')
export const sendContact = (data) =>
  request('/contact', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  })
