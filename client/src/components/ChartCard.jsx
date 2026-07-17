import { motion } from 'framer-motion'
import { CardHeader } from './ui/Card.jsx'

export default function ChartCard({ title, subtitle, icon, action, children, className = '' }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35 }}
      className={`card flex flex-col ${className}`}
    >
      <CardHeader title={title} subtitle={subtitle} icon={icon} action={action} />
      <div className="flex-1 p-5">{children}</div>
    </motion.div>
  )
}