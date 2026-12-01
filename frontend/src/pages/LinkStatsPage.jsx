import { Link, useParams } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { useLinkStats } from '../hooks/useLinks';
import { shortUrlFor } from '../api/links';
import WakingUpNotice from '../components/WakingUpNotice';

export default function LinkStatsPage() {
    const { code } = useParams()
    const { stats, isLoading, isSlow, isError, error } = useLinkStats(code)

    return (
        <main className="mx-auto max-w-2xl px-4 py-8">
            <Link to="/" className="mb-6 inline-flex items-center gap-1 text-sm text-slate-500 hover:text-slate-800">
                <ArrowLeft className="h-4 w-4"/>
                Back to all links
            </Link>

            {isLoading && (
                <div>
                    <p className="text-sm text-slate-400">Loading...</p>
                    {isSlow && <WakingUpNotice />}
                </div>
            )}

            {isError && (
                <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
                    Failed to load stats: {error.message}
                </div>
            )}

            {stats && (
                <div className="rounded-xl border border-slate-200 bg-white p-6">
                    <a href={shortUrlFor(stats.code)} target="_blank" rel="noreferrer" className="break-all text-lg font-semibold text-slate-900 hover:underline">
                        {shortUrlFor(stats.code)}
                    </a>
                    <p className="mt-1 break-all text-sm text-slate-500">{stats.original_url}</p>

                    <dl className="mt-6 grid grid-cols-2 gap-4">
                        <div>
                            <dt className="text-xs uppercase tracking-wide text-slate-400">Total clicks</dt>
                            <dd className="mt-1 text-2xl font-bold text-slate-900">{stats.click_count}</dd>
                        </div>
                        <div>
                            <dt className="text-xs uppercase tracking-wide text-slate-400">Last clicked</dt>
                            <dd className="mt-1 text-sm text-slate-700">
                                {stats.last_clicked ? new Date(stats.last_clicked).toLocaleString() : 'Never'}
                            </dd>
                        </div>
                        <div>
                            <dt className="text-xs uppercase tracking-wide text-slate-400">Created</dt>
                            <dd className="mt-1 text-sm text-slate-700">{new Date(stats.created_at).toLocaleString()}</dd>
                        </div>
                    </dl>
                </div>
            )}
        </main>
    )
}
