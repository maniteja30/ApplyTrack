import { useEffect, useState } from 'react'
import { buildSchedule, localDay } from '../utils/deadlines'

export default function useSchedule(applications) {
    const [today, setToday] = useState(localDay)

    useEffect(() => {
        let timer
        const update = () => {
            clearTimeout(timer)
            const now = new Date()
            setToday(localDay(now))
            const midnight = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1)
            timer = setTimeout(update, midnight - now + 100)
        }

        timer = setTimeout(update, 0)
        window.addEventListener('focus', update)
        return () => {
            clearTimeout(timer)
            window.removeEventListener('focus', update)
        }
    }, [])

    return buildSchedule(applications, today)
}
