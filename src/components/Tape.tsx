export const Tape = ({ side = 'left' }) => (
  <div
    aria-hidden="true"
    className={`absolute -top-4 h-[30px] w-24 z-5 bg-[#E6FF00]/90 ${
      side === 'left' ? '-left-6 -rotate-[32deg]' : '-right-6 rotate-[28deg]'
    }`}
  />
)