import { MoveRight } from "lucide-react"
import { Link, useNavigate  } from "react-router-dom"
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useEffect, useState } from "react";
import { Loader } from "./Loader";
import { useUser, type User } from "../contexts/AuthContext";
const API_URL = import.meta.env.VITE_API_URL;


export const LoginForm = () =>{
    const [isLoading, setIsLoading] = useState<boolean>(false)
    const [apiError, setApiError] = useState('');
    const [canResendVerification, setCanResendVerification] = useState(false);
    const [isResending, setIsResending] = useState(false);
    const [resendFeedback, setResendFeedback] = useState('');
    const [resendCooldown, setResendCooldown] = useState(0);
    const [loginEmail, setLoginEmail] = useState('');

    const navigate = useNavigate()
    const { setUser, isLoading: isSessionLoading } = useUser()

    useEffect(() => {
        if (resendCooldown === 0) return

        const timeoutId = window.setTimeout(() => {
            setResendCooldown((seconds) => Math.max(0, seconds - 1))
        }, 1000)

        return () => window.clearTimeout(timeoutId)
    }, [resendCooldown])
    
    const registerSchema = z.object({
        email: z.string().email('E-mail inválido'),
        password: z.string().min(6, 'Mínimo de 6 caracteres').regex(
    /^[a-zA-Z0-9!@#$%&*()_+=.,:;?-]+$/,
    'A senha contém caracteres não permitidos'
  ),
        keepConnected: z.boolean(),
    });

    const {
        register,
        handleSubmit,
        formState:{errors},
    } = useForm<{ email: string; password: string; keepConnected: boolean }>({
        resolver: zodResolver(registerSchema),
    });

    async function onSubmit(data: { email: string; password: string; keepConnected: boolean }) {
        setApiError('')
        setResendFeedback('')
        setCanResendVerification(false)
        setLoginEmail(data.email)
        setIsLoading(true)
        try {
            
            const result = await fetch(`${API_URL}/auth/login`, {
                method: 'POST',
                credentials: 'include',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    email: data.email,
                    password: data.password,
                    keepConnected: data.keepConnected,
                }),
            });
            const answer = await result.json()
            if(!result.ok){
                setApiError(answer.error)
                setCanResendVerification(answer.code === 'EMAIL_NOT_VERIFIED')
                console.log(answer.error);
                
                return
            } 
            setUser(answer as User)
            navigate("/")

        } catch {
            setApiError("Não foi possível conectar ao servidor. Verifique se a API está publicada e ativa.")
            
        } finally{
            setIsLoading(false)
        }
        
    }

    async function resendVerification() {
        if (isResending || resendCooldown > 0) return

        setResendCooldown(30)
        setIsResending(true)
        setResendFeedback('')

        try {
            const result = await fetch(`${API_URL}/auth/resend-verification`, {
                method: 'POST',
                credentials: 'include',
                headers: {'Content-Type': 'application/json'},
                body: JSON.stringify({email: loginEmail}),
            })
            const answer = await result.json()

            if (!result.ok) {
                setResendFeedback(answer.error || 'Não foi possível reenviar o email.')
                return
            }

            setResendFeedback(answer.message)
        } catch {
            setResendFeedback('Não foi possível conectar ao servidor.')
        } finally {
            setIsResending(false)
        }
    }


    return(
        <>
            <div className={`${isLoading? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'} transition-all duration-300 fixed inset-0 z-2 flex justify-center items-center bg-black/20`}>
                <Loader/>
            </div>

            <span className="text-white font-body bg-black p-1.5 px-3">Identificação</span>
            <form onSubmit={handleSubmit(onSubmit)} className="mt-6 flex flex-col gap-3">
                <div className="flex flex-col font-body gap-2">

                    <label htmlFor="email" className="text-sm">E-MAIL</label>

                    <input 
                    className="focus:outline-none focus:shadow-[8px_8px_0_#0A0A0A] transition-all duration-200 border-2 p-2.5 shadow-[5px_5px_0_#0A0A0A] " 
                    id="email" 
                    type="email" 
                    placeholder="você@email.com"
                    {...register("email",{
                        required: "Email é obrigatório"})} />
                    <p className="text-sm mt-1 text-[#FF2D6F]">{errors.email?.message}</p>

                </div>
                <div className="flex flex-col font-body gap-2">
                    <div className="flex justify-between">
                        <label htmlFor="senha" className="text-sm">SENHA</label>
                        <a href="#" className="text-sm transition-all duration-200 relative underline decoration-wavy decoration-[#a8a8a8] hover:decoration-[#1f1f1f] underline-offset-4">Esqueci minha senha</a>
                    </div>
                    <input 
                    className="focus:outline-none focus:shadow-[8px_8px_0_#0A0A0A] transition-all duration-200 border-2 p-2.5 shadow-[5px_5px_0_#0A0A0A] " 
                    id="senha" 
                    type="password" 
                    placeholder="*******"
                    {...register("password",{
                        required: "Senha é obrigatória",
                        minLength: { value: 8, message: "A senha deve ter no mínimo 8 caracteres" }

                    })} />
                    <p className="text-sm mt-1 text-[#FF2D6F]">{errors.password?.message}</p>


                </div>
                <div className="flex gap-2 items-center font-body items-center">
                    
                    <label htmlFor="connected" className="flex min-h-11 cursor-pointer items-center gap-3 text-[15px]">
                        
                    <input
                        type="checkbox"
                        id="connected"
                        className="size-[18px] cursor-pointer shrink-0 accent-[#0A0A0A]"
                        {...register("keepConnected")}
                    />
                    Manter conectado
                    </label>
                </div>
                <div className="flex items-center justify-between gap-2 flex-col">
                    {apiError && <p className="font-body text-sm text-[#FF2D6F]" role="alert">{apiError}</p>}
                    {canResendVerification && (
                        <button
                            type="button"
                            disabled={isResending || resendCooldown > 0}
                            onClick={resendVerification}
                            className="font-body cursor-pointer text-sm underline underline-offset-4 disabled:opacity-60"
                        >
                            {isResending
                                ? 'REENVIANDO...'
                                : resendCooldown > 0
                                    ? `AGUARDE ${resendCooldown}S`
                                    : 'REENVIAR EMAIL DE CONFIRMAÇÃO'}
                        </button>
                    )}
                    {resendFeedback && <p className="font-body text-sm" role="status">{resendFeedback}</p>}

                    <button disabled={isLoading || isSessionLoading} className="border-2 hover:bg-yellow-400 hover:shadow-[10px_10px_0_#0A0A0A] transition-all duration-200 cursor-pointer p-2.5 shadow-[5px_5px_0_#0A0A0A] w-full bg-yellow-300 font-display text-2xl flex justify-between items-center disabled:cursor-not-allowed disabled:opacity-60">
                        <span>ENTRAR</span> 
                        <MoveRight color="#000000" size="28px" />
                    </button>
                </div>
                <div className="w-full mt-3 border-b-4 border-dashed border-black "></div>
                <div className="flex  justify-between font-body items-center">
                    <span>Ainda não tem conta?</span>
                    <Link to="/auth/register" className="bg-pink-500 text-center shrink-0 rotate-2 cursor-pointer border-transparent border-2 hover:border-black transition-all duration-150 p-0.5 px-2">Criar conta</Link>
                </div>
            </form>
        </>
    )
}