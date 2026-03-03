const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:5000'

export function resolveImageUrl(url) {
  if (!url) {
    return ''
  }

  if (/^https?:\/\//i.test(url)) {
    return url
  }

  if (url.startsWith('/media/') || url.startsWith('/static/')) {
    return `${API_BASE_URL}${url}`
  }

  return url
}

async function request(path, options = {}) {
  const response = await fetch(`${API_BASE_URL}${path}`, options)
  if (!response.ok) {
    throw new Error(`API error: ${response.status}`)
  }
  return response.json()
}

export const pageApi = {
  home: () => request('/'),
  about: () => request('/about'),
  courses: () => request('/courses'),
  teachers: () => request('/teachers'),
  homeTeachers: () => request('/teachers/home'),
  results: () => request('/results'),
  facilities: () => request('/facilities'),
  gallery: () => request('/gallery'),
  folderGallery: () => request('/gallery/folder'),
  faq: () => request('/faq'),
  contact: () => request('/contact'),
  publicFeedback: () => request('/feedback/public'),
  submitFeedback: (payload) =>
    request('/feedback', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload),
    }),
  listFeedback: (password) =>
    request('/feedback', {
      headers: {
        'X-Admin-Password': password,
      },
    }),
  updateTeachers: (password, teachers) =>
    request('/admin/teachers', {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        'X-Admin-Password': password,
      },
      body: JSON.stringify({ teachers }),
    }),
  updateGallery: (password, gallery) =>
    request('/admin/gallery', {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        'X-Admin-Password': password,
      },
      body: JSON.stringify({ gallery }),
    }),
  uploadImage: (password, imageFile) => {
    const formData = new FormData()
    formData.append('image', imageFile)
    return request('/admin/upload-image', {
      method: 'POST',
      headers: {
        'X-Admin-Password': password,
      },
      body: formData,
    })
  },
}
