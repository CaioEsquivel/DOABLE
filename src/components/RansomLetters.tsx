import type { ElementType } from 'react'

interface RansomProps {
  text: string
  as?: ElementType
  size?: string
  className?: string
}

const LETTERS = [
  { fontFamily: "'Anton', sans-serif", background: '#F4F0E6', color: '#0A0A0A', rot: -4 },
  { fontFamily: "'Special Elite', monospace", background: '#FF2D6F', color: '#0A0A0A', rot: 3 },
  { fontFamily: "'Permanent Marker', cursive", background: '#E6FF00', color: '#0A0A0A', rot: -2 },
  { fontFamily: "'Anton', sans-serif", background: '#0A0A0A', color: '#F4F0E6', rot: 5, border: '3px solid #F4F0E6' },
  { fontFamily: "'Special Elite', monospace", background: '#F4F0E6', color: '#0A0A0A', rot: -3 },
  { fontFamily: "'Permanent Marker', cursive", background: '#FF2D6F', color: '#0A0A0A', rot: 2 },
]
 
export const Ransom = ({
  text,
  as: Tag = 'h1',
  size = 'clamp(40px, 8vw, 92px)',
  className = '',
}: RansomProps) => (
  <Tag
    aria-label={text}
    className={`flex flex-wrap items-center gap-1.5 leading-none ${className}`}
    style={{ fontSize: size }}
  >
    {[...text].map((ch, i) => {
      if (ch === ' ') return <span key={i} className="w-[.4em]" aria-hidden="true" />
      const { rot, ...s } = LETTERS[i % LETTERS.length]
      return (
        <span
          key={i}
          aria-hidden="true"
          style={{ ...s, display: 'inline-block', padding: '.04em .14em', transform: `rotate(${rot}deg)` }}
        >
          {ch}
        </span>
      )
    })}
  </Tag>
)