import { useEffect } from 'react'
import { logActivity } from '../api/api'

export default function useActivityTimer(eventType, metadata = {}) {
    useEffect(() => {
        if (!eventType) return
        const startedAt = Date.now()

        return () => {
            const durationSeconds = Math.max(
                0,
                Math.round((Date.now() - startedAt) / 1000)
            )

            if (durationSeconds === 0) return

            logActivity({
                event_type: eventType,
                duration_seconds: durationSeconds,
                ...metadata,
            }).catch(() => {
                // Non-blocking: analytics failures shouldn't break UX
            })
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [eventType, JSON.stringify(metadata)])
}

