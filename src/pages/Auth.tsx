import { Grain } from '../components/Noise'
import { Halftone } from '../components/Halftone'
import { Hazard } from '../components/Hazard'
import { Ransom } from '../components/RansomLetters'
import { Paper } from '../components/Paper'
import { Tape } from '../components/Tape'
import { Outlet, useLocation } from 'react-router-dom'

export const AuthPage = () => {
  const { pathname } = useLocation()
  const isRegister = pathname.endsWith('/register')
  const isVerification = pathname.endsWith('/verify-email')
  const ransomText = isRegister ? 'CADASTRAR' : isVerification ? 'VERIFICAÇÃO' : 'ENTRAR'
  const ransomSize = isVerification
    ? 'clamp(20px, 2.8vw, 28px)'
    : isRegister
      ? 'clamp(28px, 4vw, 44px)'
      : 'clamp(32px, 5vw, 56px)'

  return (
    <>
    <Grain />
     <main className="flex h-screen w-full">
    <div className="relative flex w-120 flex-col justify-between overflow-hidden bg-[#0A0A0A] p-12 pb-20 text-[#F4F0E6]">
      <Halftone />
      {/* conteúdo acima do halftone precisa de "relative" */}
      <div className="flex justify-between items-center">
        <span className="relative self-start bg-[#E6FF00] px-3 py-1.5 font-marker text-[#0A0A0A] -rotate-2">
          [ DOABLE ]
        </span>
        <span className="relative self-end bg-white h-[80px] w-[80px] text-md flex items-center justify-center  p-3 rounded-full font-display text-center text-[#0A0A0A] rotate-2">
          ACESSO <br /> Nº 001
        </span>

      </div>
      <Ransom
        text={ransomText}
        size={ransomSize}
        className="relative flex-1 justify-center"
      />
      <Hazard height={30} className="z-20 w-full" />
    </div>
 
    <Paper className="flex flex-1 items-center justify-center p-12">
      <div className="relative w-full max-w-[420px] -rotate-1 border-[3px] border-[#0A0A0A] bg-[#F4F0E6] p-8 shadow-[10px_10px_0_#0A0A0A]">
        <Tape side="left" />
        <Tape side="right" />
        

        <Outlet />
      </div>
    </Paper>
  </main>
  </>
  )
}