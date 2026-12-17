const noise = `url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='300' height='300'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='2' stitchTiles='stitch'/><feColorMatrix type='saturate' values='0'/></filter><rect width='100%25' height='100%25' filter='url(%23n)'/></svg>")`

export const Grain = () => (
  <>
    {/* clareia as áreas pretas */}
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[9999] opacity-[0.14] mix-blend-screen"
      style={{ backgroundImage: noise }}
    />
    {/* escurece as áreas claras */}
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[9999] opacity-30 mix-blend-multiply"
      style={{ backgroundImage: noise }}
    />
  </>
)