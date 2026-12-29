export const Hazard = ({ height = 28, className = '' }) => (
  <div
    aria-hidden="true"
    className={`absolute inset-x-0 bottom-0 ${className}`}
    style={{
      height,
      backgroundImage:
        'repeating-linear-gradient(-45deg, #E6FF00 0 14px, #0A0A0A 14px 28px)',
    }}
  />
)