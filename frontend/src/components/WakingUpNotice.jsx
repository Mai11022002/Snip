// Shown when a request takes a while: the free API server sleeps when idle and needs up to a minute to start
export default function WakingUpNotice() {
    return (
        <p className="mx-auto mt-2 max-w-sm text-xs text-slate-500">
            Waking up the free server. The first request after it has been idle can take up to a minute.
        </p>
    )
}
