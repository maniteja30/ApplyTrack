import { buildSchedule } from '../utils/deadlines'
import useLocalDay from './useLocalDay'

export default function useSchedule(applications) {
    const today = useLocalDay()
    return buildSchedule(applications, today)
}
