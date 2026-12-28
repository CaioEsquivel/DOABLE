import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource/anton'
import '@fontsource/special-elite'
import '@fontsource/permanent-marker'
import './index.css'
import { Navigate } from "react-router-dom";

import { createBrowserRouter, RouterProvider } from 'react-router-dom'

import { AuthPage } from './pages/Auth'
import { LoginForm } from './components/LoginForm'
import { RegisterForm } from './components/RegisterForm'
import { VerifyEmail } from './components/VerifyEmail'
import { UserProvider } from './contexts/AuthContext'
import { Index } from './pages/Index'

const router = createBrowserRouter([
  { path: "/", element: <Index /> },
  {
    path:"/auth",
    element: <AuthPage/>,
    children:[
      { index: true, element: <Navigate to="login" replace /> },
      {path:"register", element:<RegisterForm/>},
      {path:"login", element:<LoginForm/>},
      {path:"verify-email", element:<VerifyEmail/>}
    ]
  }
])

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <UserProvider>
      <RouterProvider router={router} />
    </UserProvider>
  </StrictMode>,
)
