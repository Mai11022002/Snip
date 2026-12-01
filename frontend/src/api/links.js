const BASE_URL = import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000'

// FastAPI sends `detail` as a string for our own errors (like 404 "Link not found"),
// but as a list of objects when request validation fails (422). Turn either into a readable message.
function errorMessage(detail, res) {
    if (typeof detail === 'string') return detail
    if (Array.isArray(detail) && detail.length > 0) {
        const first = detail[0]
        if (first.loc?.includes('url')) return 'Please enter a valid URL, starting with http:// or https://'
        return first.msg || 'The request was not valid'
    }
    return `Request failed: ${res.status} ${res.statusText}`
}

async function handleResponse(res) {
    if (!res.ok) {
        const body = await res.json().catch(() => ({}))
        throw new Error(errorMessage(body.detail, res))
    }
    return res.json()
}

export async function fetchLinks() {
    const res = await fetch(`${BASE_URL}/links`)
    return handleResponse(res)
}

export async function createLink(url) {
    const res = await fetch(`${BASE_URL}/links`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url }),
    })
    return handleResponse(res)
}

export async function fetchLinkStats(code) {
    const res = await fetch(`${BASE_URL}/links/${encodeURIComponent(code)}/stats`)
    return handleResponse(res)
}

export async function deleteLink(code) {
    const res = await fetch(`${BASE_URL}/links/${encodeURIComponent(code)}`, { method: 'DELETE' })
    return handleResponse(res)
}

export function shortUrlFor(code) {
    return `${BASE_URL}/${code}`
}
