import { forwardRef, useId } from 'react'
import { ChevronDown } from 'lucide-react'

const Select = forwardRef(function Select(
  { label, error, children, className = '', placeholder, ...props },
  ref,
) {
  const id = useId()
  return (
    <div className="w-full">
      {label && <label htmlFor={id} className="labelBase">{label}</label>}
      <div className="relative">
        <select
          ref={ref}
          id={id}
          className={`inputBase appearance-none pr-9 ${error ? 'border-red-400' : ''} ${className}`}
          {...props}
        >
          {placeholder && <option value="">{placeholder}</option>}
          {children}
        </select>
        <ChevronDown className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-ink-400" />
      </div>
      {error && <p className="mt-1 text-xs text-red-500">{error}</p>}
    </div>
  )
})

export default Select