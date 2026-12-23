export const Halftone = ({ angle = 210, fade = 55, color = '#FF2D6F', size = 16 }) => {
  const mask = `linear-gradient(${angle}deg, #000 0%, transparent ${fade}%)`
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0"
      style={{
        backgroundImage: `radial-gradient(${color} 30%, transparent 32%)`,
        backgroundSize: `${size}px ${size}px`,
        WebkitMaskImage: mask,
        maskImage: mask,
      }}
    />
  )
}