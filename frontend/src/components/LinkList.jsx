import LinkCard from './LinkCard';

export default function LinkList({ links, onDeleted }) {
    if (links.length === 0) {
        return <p className="mt-8 text-center text-sm text-slate-500">No links yet.</p>
    }

    return (
        <div className="mt-6 flex flex-col gap-3">
            {links.map((link) => (
                <LinkCard key={link.code} link={link} onDeleted={onDeleted}/>
            ))}
        </div>
    )
}