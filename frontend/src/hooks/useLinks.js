import { useCallback, useEffect, useRef, useState } from "react";
import { fetchLinks, fetchLinkStats } from '../api/links';

// The API runs on Render's free tier, which sleeps when idle and takes up to a minute to wake.
// After this many milliseconds of loading, the UI explains the wait instead of looking frozen.
const SLOW_AFTER_MS = 4000

// true once `active` has been true for SLOW_AFTER_MS
export function useSlowFlag(active) {
    const [slow, setSlow] = useState(false)

    useEffect(() => {
        if (!active) return
        const timer = setTimeout(() => setSlow(true), SLOW_AFTER_MS)
        // reset when loading finishes (or the component goes away), ready for the next request
        return () => {
            clearTimeout(timer)
            setSlow(false)
        }
    }, [active])

    return slow
}

export function useLinks() {
    const [links, setLinks] = useState([])
    const [isLoading, setIsLoading] = useState(true)
    const [error, setError] = useState(null)
    const mounted = useRef(true)

    useEffect(() => {
        mounted.current = true
        return () => {
            mounted.current = false
        }
    }, [])

    const refresh = useCallback(async () => {
        try {
            const data = await fetchLinks()
            if (mounted.current) {
                setLinks(data)
                setError(null)
            }
        } catch (err) {
            if (mounted.current) setError(err)
        } finally {
            if (mounted.current) setIsLoading(false)
        }
    }, [])

    // Load the list as soon as the page opens. State is only set inside the promise callbacks,
    // which is what React's rules expect from an effect that fetches data.
    useEffect(() => {
        let active = true
        fetchLinks()
            .then((data) => {
                if (active) {
                    setLinks(data)
                    setError(null)
                }
            })
            .catch((err) => {
                if (active) setError(err)
            })
            .finally(() => {
                if (active) setIsLoading(false)
            })
        return () => {
            active = false
        }
    }, [])

    // ...and again whenever the tab becomes visible, so click counts are fresh after visiting a short link
    useEffect(() => {
        function handleVisibilityChange() {
            if (document.visibilityState === 'visible') {
                refresh()
            }
        }
        document.addEventListener('visibilitychange', handleVisibilityChange)
        return () => {
            document.removeEventListener('visibilitychange', handleVisibilityChange)
        }
    }, [refresh])

    const isSlow = useSlowFlag(isLoading)

    return { links, isLoading, isSlow, isError: Boolean(error), error, refresh }
}

export function useLinkStats(code) {
    const [stats, setStats] = useState(null)
    const [isLoading, setIsLoading] = useState(true)
    const [error, setError] = useState(null)

    useEffect(() => {
        let cancelled = false

        async function load() {
            try {
                const data = await fetchLinkStats(code)
                if (!cancelled) setStats(data)
            } catch (err) {
                if (!cancelled) setError(err)
            } finally {
                if (!cancelled) setIsLoading(false)
            }
        }

        load()
        return () => {
            cancelled = true
        }
    }, [code])

    const isSlow = useSlowFlag(isLoading)

    return { stats, isLoading, isSlow, isError: Boolean(error), error }
}
