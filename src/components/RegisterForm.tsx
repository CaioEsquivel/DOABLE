
import { MoveRight,RefreshCw } from "lucide-react"
import { Link } from "react-router-dom"
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useState } from "react";
import { Loader } from "./Loader";
const API_URL = import.meta.env.VITE_API_URL;


export const RegisterForm = () =>{
    const [isLoading, setIsLoading] = useState<boolean>(false)
    const [apiError, setApiError] = useState('');
    const [emailSent, setEmailSent] = useState(false);
    
    const registerSchema = z.object({
        name: z.string().min(3, 'Nome inválido'),
        email: z.string().email('E-mail inválido'),
        password: z.string().min(6, 'Mínimo de 6 caracteres').regex(
    /^[a-zA-Z0-9!@#$%&*()_+=.,:;?-]+$/,
    'A senha contém caracteres não permitidos'
  ),
    });

    const {
        register,
        handleSubmit,
        formState:{errors},
    } = useForm<{ name: string; email: string; password: string }>({
        resolver: zodResolver(registerSchema),
    });

    async function onSubmit(data: { name: string; email: string; password: string }) {
        setApiError('')
        setIsLoading(true)
        try {
            
            const result = await fetch(`${API_URL}/auth/register`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    name: data.name,
                    email: data.email,
                    password: data.password
                }),
            });
            const answer = await result.json()
            if(result.ok){
                setEmailSent(true)
            }
            if(!result.ok){
                setApiError(answer.error)
                console.log(answer.error);
                
                return
            } 

            console.log(answer);
        } catch {
            setApiError("Não foi possível conectar ao servidor.")
            
        } finally{
            setIsLoading(false)
        }
        
    }


    return(
        <>
            <div className={`${isLoading? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'} transition-all duration-300 fixed inset-0 z-2 flex justify-center items-center bg-black/20`}>
                <Loader/>
            </div>

            <div className={`${emailSent? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'} py-20 px-10 transition-all duration-300 fixed inset-0 z-2 flex  items-center flex-col justify-center gap-10 bg-[#3b363b]`}>
                <span className=" ml-2 font-display  text-4xl text-center text-white/90 -rotate-2">Verifique seu email</span>
                <button onClick={()=>window.navigation.reload()} className="border-2  hover:bg-white/90 hover:shadow-[10px_10px_0_#0A0A0A] transition-all duration-200 cursor-pointer p-2.5 shadow-[5px_5px_0_#0A0A0A] w-full  bg-gray-300 font-display text-2xl flex justify-between items-center"  >
                    <span>RECARREGAR</span> 
                    <RefreshCw  color="#000000" size="28px" />
                </button>
            </div>

            <span className="text-white font-body bg-black p-1.5 px-3">Identificação</span>
            <form onSubmit={handleSubmit(onSubmit)} className="mt-6 flex flex-col gap-3">
                <div className="flex flex-col font-body gap-2">

                    <label htmlFor="nome" className="text-sm">NOME DE USUÁRIO</label>

                    <input 
                    className="focus:outline-none focus:shadow-[8px_8px_0_#0A0A0A] transition-all duration-200 border-2 p-2.5 shadow-[5px_5px_0_#0A0A0A] " 
                    id="nome" 
                    type="text" 
                    placeholder="seu nome"
                    {...register("name",{
                        required: "Nome é obrigatório"})} />
                    <p className="text-sm mt-1 text-[#FF2D6F]">{errors.name?.message}</p>

                </div>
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
                        <label htmlFor="senha" className="text-sm">SENHA</label>
                    <input 
                    className="focus:outline-none focus:shadow-[8px_8px_0_#0A0A0A] transition-all duration-200 border-2 p-2.5 shadow-[5px_5px_0_#0A0A0A] " 
                    id="senha" 
                    type="password" 
                    placeholder="*******"
                    {...register("password",{
                        required: "Senha é obrigatória"
                    })} />
                    <p className="text-sm mt-1 text-[#FF2D6F]">{errors.password?.message}</p>


                </div>
                <div className="flex gap-2 items-center font-body">
                    

                </div>
                <div className="flex items-center justify-between gap-2 flex-col">
                    {apiError && <p className="font-body text-sm text-[#FF2D6F]" role="alert">{apiError}</p>}

                    <button className="border-2  hover:bg-yellow-400 hover:shadow-[10px_10px_0_#0A0A0A] transition-all duration-200 cursor-pointer p-2.5 shadow-[5px_5px_0_#0A0A0A] w-full  bg-yellow-300 font-display text-2xl flex justify-between items-center"  >
                        <span>REGISTRAR</span> 
                        <MoveRight color="#000000" size="28px" />
                    </button>
                </div>
                <div className="w-full mt-3 border-b-4 border-dashed border-black "></div>
                <div className="flex justify-between font-body items-center">
                    <span>Já possui uma conta?</span>
                    <Link to="/auth/login" className="rotate-2 bg-pink-500 cursor-pointer border-transparent border-2 hover:border-black transition-all duration-150 p-0.5 px-2">Login</Link>
                </div>
            </form>
        </>
    )
}