import { useEffect, useState } from "react"
import { Link, useSearchParams } from "react-router-dom"

const API_URL = import.meta.env.VITE_API_URL

type VerificationState = "loading" | "success" | "error"

export const VerifyEmail = () => {
    const [searchParams] = useSearchParams()
    const [state, setState] = useState<VerificationState>("loading")
    const [message, setMessage] = useState("Verificando seu email...")
    const token = searchParams.get("token")

    useEffect(() => {
        let isCurrent = true

        async function verifyEmail() {
            if (!token) {
                setState("error")
                setMessage("Link de verificação inválido.")
                return
            }

            try {
                const response = await fetch(
                    `${API_URL}/auth/verify-email?token=${encodeURIComponent(token)}`
                )
                const result = await response.json()

                if (!response.ok) {
                    throw new Error(result.error || "Não foi possível verificar seu email.")
                }

                if (isCurrent) {
                    setState("success")
                    setMessage("Email autorizado com sucesso!")
                }
            } catch (error) {
                if (isCurrent) {
                    setState("error")
                    setMessage(
                        error instanceof Error
                            ? error.message
                            : "Não foi possível conectar ao servidor."
                    )
                }
            }
        }

        void verifyEmail()

        return () => {
            isCurrent = false
        }
    }, [token])

    return (
        <div className="flex flex-col gap-5 text-center font-body">
            <h1 className="font-display text-3xl">
                {state === "loading" ? "VERIFICANDO" : state === "success" ? "EMAIL OK!" : "OPS!"}
            </h1>
            <p role={state === "error" ? "alert" : "status"}>{message}</p>
            {state !== "loading" && (
                <Link
                    to="/auth/login"
                    className="border-2 border-black bg-yellow-300 p-2.5 font-display text-xl shadow-[5px_5px_0_#0A0A0A]"
                >
                    IR PARA LOGIN
                </Link>
            )}
        </div>
    )
}
