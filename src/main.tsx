import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'

import { createBrowserRouter, RouterProvider } from 'react-router-dom'

import { AuthPage } from './pages/Auth'
import { LoginPage } from './components/LoginPage'
import { RegisterPage } from './components/RegisterPage'

const router = createBrowserRouter([
  {
    path:"/auth",
    element: <AuthPage/>,
    children:[
      {path:"register", element:<RegisterPage/>},
      {path:"login", element:<LoginPage/>}
    ]
  }
])

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <RouterProvider router={router} />
  </StrictMode>,
)
