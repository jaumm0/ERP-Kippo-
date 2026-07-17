import { forwardRef, useId } from 'react'

const Input = forwardRef(function Input(
  { label, error, hint, icon: Icon, className = '', containerClassName = '', ...props },
  ref,
) {
  const id = useId()
  return (
    <div className={`w-full ${containerClassName}`}>
      {label && <label htmlFor={id} className="labelBase">{label}</label>}
      <div className="relative">
        {Icon && <Icon className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-ink-400" />}
        <input
          ref={ref}
          id={id}
          className={`inputBase ${Icon ? 'pl-9' : ''} ${error ? 'border-red-400 focus:ring-red-400/40' : ''} ${className}`}
          {...props}
        />
      </div>
      {error ? (
        <p className="mt-1 text-xs text-red-500">{error}</p>
      ) : hint ? (
        <p className="mt-1 text-xs text-ink-400">{hint}</p>
      ) : null}
    </div>
  )
})

export default Input