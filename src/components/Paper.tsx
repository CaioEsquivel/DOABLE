import type { ReactNode } from 'react'

interface PaperProps {
  className?: string
  children?: ReactNode
}

export const Paper = ({ className = '', children }: PaperProps) => (
  <div
    className={`relative bg-[#E4DFD2] text-[#0A0A0A] ${className}`}
    style={{
      backgroundImage:
        'repeating-linear-gradient(0deg, rgba(10,10,10,.05) 0 2px, transparent 1px 10px)',
    }}
  >
    {children}
  </div>
)