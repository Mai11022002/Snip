import { useState } from 'react';
import { createLink } from '../api/links';

export default function LinkForm({ onCreated }) {
    const [url, setUrl] = useState('')
    const [submitting, setSubmitting] = useState(false)
    const [error, setError] = useState(null)

    async function handleSubmit(e) {
        e.preventDefault()
        setSubmitting(true)
        setError(null)
        try {
            await createLink(url)
            setUrl('')
            onCreated()
        } catch (err) {
            setError(err.message)
        } finally {
            setSubmitting(false)
        }
    }

    return (
        <form onSubmit={handleSubmit} className="flex flex-col gap-2 sm:flex-row">
            <input
                type="url"
                required
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                placeholder="https://example.com/a-very-long-url"
                className="flex-1 rounded-lg border border-slate-300 px-4 py-2 text-sm outline-none focus:border-slate-500"
            />
            <button
                type="submit"
                disabled={submitting}
                className="rounded-lg bg-slate-900 px-5 py-2 text-sm font-medium text-white transition hover:bg-slate-700 disabled:opacity-50"
            >
                {submitting ? 'Shortening...' : 'Shorten'}
            </button>
            {error && <p className="text-sm text-red-600 sm:ml-2 sm:self-center">{error}</p>}
        </form>
    )
}