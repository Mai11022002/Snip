import { useCallback, useEffect, useRef, useState } from "react";
import { fetchLinks, fetchLinkStats } from '../api/links';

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

    return { links, isLoading, isError: Boolean(error), error, refresh }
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

    return { stats, isLoading, isError: Boolean(error), error }
}