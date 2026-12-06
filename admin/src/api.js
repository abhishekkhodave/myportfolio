const TOKEN_KEY = 'admin_token'
const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || '').replace(/\/+$/, '')

const apiUrl = (path) => `${API_BASE_URL}/api${path}`

export const getToken = () => {
  try { return localStorage.getItem(TOKEN_KEY) || '' } catch { return '' }
}

export const setToken = (token) => {
  try {
    if (token) localStorage.setItem(TOKEN_KEY, token)
    else localStorage.removeItem(TOKEN_KEY)
  } catch { /* ignore */ }
}

async function request(path, options = {}) {
  // FormData (photo upload) must NOT get a Content-Type header set here —
  // fetch needs to set its own multipart boundary, so JSON requests get
  // 'application/json' but FormData bodies get nothing and the browser
  // fills it in.
  const isFormData = options.body instanceof FormData
  const res = await fetch(apiUrl(path), {
    ...options,
    headers: {
      ...(options.body && !isFormData ? { 'Content-Type': 'application/json' } : {}),
      'X-Admin-Token': getToken(),
      ...options.headers,
    },
  })
  if (!res.ok) {
    let detail = `Request failed with status ${res.status}`
    try {
      const body = await res.json()
      if (body?.detail) detail = typeof body.detail === 'string' ? body.detail : detail
    } catch { /* body wasn't JSON */ }
    const error = new Error(detail)
    error.status = res.status
    throw error
  }
  return res.status === 204 ? null : res.json()
}

// Verifies the saved token actually works, without assuming any one
// endpoint — /admin/profile is the cheapest admin-only GET to probe.
export const checkToken = () => request('/admin/profile')

export const getProfile = () => request('/admin/profile')
export const updateProfile = (data) => request('/admin/profile', { method: 'PUT', body: JSON.stringify(data) })

export const listStats = () => request('/admin/stats')
export const createStat = (data) => request('/admin/stats', { method: 'POST', body: JSON.stringify(data) })
export const updateStat = (id, data) => request(`/admin/stats/${id}`, { method: 'PUT', body: JSON.stringify(data) })
export const deleteStat = (id) => request(`/admin/stats/${id}`, { method: 'DELETE' })

export const listSkillGroups = () => request('/admin/skills')
export const createSkillGroup = (data) => request('/admin/skills', { method: 'POST', body: JSON.stringify(data) })
export const updateSkillGroup = (id, data) => request(`/admin/skills/${id}`, { method: 'PUT', body: JSON.stringify(data) })
export const deleteSkillGroup = (id) => request(`/admin/skills/${id}`, { method: 'DELETE' })

export const listStages = () => request('/admin/stages')
export const createStage = (data) => request('/admin/stages', { method: 'POST', body: JSON.stringify(data) })
export const updateStage = (id, data) => request(`/admin/stages/${id}`, { method: 'PUT', body: JSON.stringify(data) })
export const deleteStage = (id) => request(`/admin/stages/${id}`, { method: 'DELETE' })

export const listJobs = () => request('/admin/jobs')
export const createJob = (data) => request('/admin/jobs', { method: 'POST', body: JSON.stringify(data) })
export const updateJob = (id, data) => request(`/admin/jobs/${id}`, { method: 'PUT', body: JSON.stringify(data) })
export const deleteJob = (id) => request(`/admin/jobs/${id}`, { method: 'DELETE' })

export const listProjects = () => request('/admin/projects')
export const createProject = (data) => request('/admin/projects', { method: 'POST', body: JSON.stringify(data) })
export const updateProject = (id, data) => request(`/admin/projects/${id}`, { method: 'PUT', body: JSON.stringify(data) })
export const deleteProject = (id) => request(`/admin/projects/${id}`, { method: 'DELETE' })

export const listMessages = () => request('/admin/messages')
export const deleteMessage = (id) => request(`/admin/messages/${id}`, { method: 'DELETE' })

export const listPhotos = (slot) => request(`/admin/photos?slot=${slot}`)
export const uploadPhoto = (slot, file) => {
  const form = new FormData()
  form.append('file', file)
  return request(`/admin/photos?slot=${slot}`, { method: 'POST', body: form })
}
export const activatePhoto = (id) => request(`/admin/photos/${id}/activate`, { method: 'PUT' })
export const deletePhoto = (id) => request(`/admin/photos/${id}`, { method: 'DELETE' })
export const uploadResume = (file) => {
  const form = new FormData()
  form.append('file', file)
  return request('/admin/resume', { method: 'POST', body: form })
}

// The gallery <img> can't attach the X-Admin-Token header itself, so this
// fetches the bytes through `request`'s auth and hands back a blob: URL
// the <img> tag can use directly.
export const photoThumbUrl = async (id) => {
  const res = await fetch(apiUrl(`/admin/photos/${id}/file`), { headers: { 'X-Admin-Token': getToken() } })
  if (!res.ok) throw new Error('Could not load photo')
  const blob = await res.blob()
  return URL.createObjectURL(blob)
}
