import { Link } from 'react-router-dom';
import { Trash2 } from 'lucide-react';
import { shortUrlFor, deleteLink } from '../api/links';

export default function LinkCard({ link, onDeleted }) {
    const shortUrl = shortUrlFor(link.code)

    async function handleDelete() {
        await deleteLink(link.code)
        onDeleted()
    }

    return (
        <div className="flex items-center justify-between gap-4 rounded-x1 border border-slate-200 bg-white p-4">
            <div className="min-w-0 flex-1">
                <a
                    href={shortUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="font-medium text-slate-900 hover:underline"
                >
                    {shortUrl}
                </a>
                <p className="mt-1 truncate text-sm text-slate-500">{link.original_url}</p>
            </div>
            <Link
                to={`/links/${link.code}`}
                className="shrink-0 rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-700 hover:bg-slate-200"
            >
                {link.click_count} click{link.click_count === 1 ? '' : 's'}
            </Link>
            <button
                onClick={handleDelete}
                aria-label="Delete link"
                className="shrink-0 text-slate-400 hover:text-red-500"
            >
                <Trash2 className="h-4 w-4" />
            </button>
        </div>
    )
}