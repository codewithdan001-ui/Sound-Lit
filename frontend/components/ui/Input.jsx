/**
 * Input Component
 * 
 * Reusable form input with label, error message, and icon support.
 * 
 * Props:
 *   label       — field label text
 *   type        — 'text' | 'email' | 'password'
 *   placeholder — placeholder text
 *   value       — controlled value
 *   onChange    — change handler
 *   error       — error message string (shown below input in red)
 *   icon        — optional React icon component
 *   name        — input name attribute
 *   required    — boolean
 */

'use client';

export default function Input({
  label,
  type = 'text',
  placeholder,
  value,
  onChange,
  error,
  icon: Icon,
  name,
  required = false,
  className = '',
  ...props
}) {
  return (
    <div className={`flex flex-col gap-1.5 ${className}`}>
      {/* Label */}
      {label && (
        <label className="text-sm font-medium text-text-secondary">
          {label}
          {required && <span className="text-error ml-1">*</span>}
        </label>
      )}

      {/* Input wrapper */}
      <div className="relative">
        {/* Optional icon on the left */}
        {Icon && (
          <div className="absolute left-3 top-1/2 -translate-y-1/2 text-text-secondary">
            <Icon size={18} />
          </div>
        )}

        <input
          type={type}
          name={name}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          required={required}
          className={`
            w-full
            ${Icon ? 'pl-10' : 'pl-4'} pr-4 py-3
            bg-white/5 border rounded-xl
            text-text-primary placeholder:text-text-secondary/50
            text-sm
            transition-all duration-200
            focus:outline-none focus:ring-2 focus:ring-primary/50
            min-h-[44px]
            ${error
              ? 'border-error focus:ring-error/50'
              : 'border-white/10 hover:border-white/20'
            }
          `}
          {...props}
        />
      </div>

      {/* Error message shown below input */}
      {error && (
        <p className="text-xs text-error mt-0.5">{error}</p>
      )}
    </div>
  );
}
