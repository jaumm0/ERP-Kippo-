import { forwardRef, useId } from 'react'

const Textarea = forwardRef(function Textarea({ label, error, className = '', ...props }, ref) {
  const id = useId()
  return (
    <div className="w-full">
      {label && <label htmlFor={id} className="labelBase">{label}</label>}
      <textarea ref={ref} id={id} className={`input-base ${className}`} {...props} />
      {error && <p className="mt-1 text-xs text-red-500">{error}</p>}
    </div>
  )
})

export default Textarea