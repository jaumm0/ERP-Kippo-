import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
  Filler,
} from 'chart.js'

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
  Filler,
)

export const chartGridColor = (isDark) => (isDark ? 'rgba(148,163,184,0.12)' : 'rgba(148,163,184,0.18)')
export const chartTickColor = (isDark) => (isDark ? '#94a3b8' : '#64748b')