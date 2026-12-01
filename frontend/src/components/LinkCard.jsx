import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Trash2 } from 'lucide-react';
import { shortUrlFor, deleteLink } from '../api/links';

export default function LinkCard({ link, onDeleted }) {
    const shortUrl = shortUrlFor(link.code)
    const [deleting, setDeleting] = useState(false)
    const [error, setError] = useState(null)

    async function handleDelete() {
        if (!window.confirm('Delete this short link? Anyone using it will get a "not found" page.')) return
        setDeleting(true)
        setError(null)
        try {
            await deleteLink(link.code)
            onDeleted()
        } catch (err) {
            setError(err.message)
            setDeleting(false)
        }
    }

    return (
        <div className="rounded-xl border border-slate-200 bg-white p-4">
            <div className="flex items-center justify-between gap-4">
                <div className="min-w-0 flex-1">
                    <a
                        href={shortUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="break-all font-medium text-slate-900 hover:underline"
                    >
                        {shortUrl}
                    </a>
                    <p className="mt-1 truncate text-sm text-slate-500">{link.original_url}</p>
                </div>
                <Link
                    to={`/link/${link.code}`}
                    className="shrink-0 rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-700 hover:bg-slate-200"
                >
                    {link.click_count} click{link.click_count === 1 ? '' : 's'}
                </Link>
                <button
                    type="button"
                    onClick={handleDelete}
                    disabled={deleting}
                    aria-label="Delete link"
                    className="shrink-0 text-slate-400 hover:text-red-500 disabled:opacity-40"
                >
                    <Trash2 className="h-4 w-4" />
                </button>
            </div>
            {error && <p className="mt-2 text-xs text-red-600">Couldn't delete: {error}</p>}
        </div>
    )
}
