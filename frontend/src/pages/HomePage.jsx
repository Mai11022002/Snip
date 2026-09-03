import { useLinks } from '../hooks/useLinks';
import LinkForm from '../components/LinkForm';
import LinkList from '../components/LinkList';

export default function HomePage() {
    const { links, isLoading, isError, error, refresh } = useLinks()

    return (
        <main className="mx-auto max-w-2xl px-4 py-8">
            <LinkForm onCreated={refresh} />

            {isLoading && <p className="mt-8 text-center text-sm text-slate-400">Loading...</p>}

            {isError && (
                <div className="mt-6 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
                    Failed to load links: {error.message}
                </div>
            )}

            {!isLoading && !isError && <LinkList links={links} onDeleted={refresh} />}
        </main>
    )
}