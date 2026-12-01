import { Link } from 'react-router-dom';
import { Link2 } from 'lucide-react';

export default function Header() {
    return (
        <header className="border-b border-slate-200 bg-white">
            <div className="mx-auto max-w-2xl px-4 py-6">
                <Link to="/" className="flex items-center gap-2">
                    <Link2 className="h-6 w-6 text-slate-900" />
                    <div>
                        <h1 className="text-2xl font-bold text-slate-900">Snip</h1>
                        <p className="mt-1 text-sm text-slate-500">
                            A tiny URL shortener with click analytics, built with React, Tailwind and FastAPI
                        </p>
                    </div>
                </Link>
            </div>
        </header>
    )
}
