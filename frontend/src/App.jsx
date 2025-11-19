import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import './App.css'

import MainLayout from './components/MainLayout'
import ProtectedRoute from './components/ProtectedRoute'
import Home from './views/Home'
import Login from './views/Login'
import Register from './views/Register'
import NotFound from './views/NotFound'
import AgentDetail from './views/AgentDetail'
import Admin from './views/Admin'

function App() {
  return (
    <>
      <BrowserRouter>
        <Routes>
          <Route path='/login' element={ <Login /> }/>
          <Route path='/register' element={ <Register /> }/>
          <Route element={ <MainLayout />}>
            <Route path='/' element={ 
              <ProtectedRoute>
                <Home />
              </ProtectedRoute>
            } />
            <Route path='/agentes/:id' element={ 
              <ProtectedRoute>
                <AgentDetail />
              </ProtectedRoute>
            } />
            <Route path='/admin' element={ 
              <ProtectedRoute>
                <Admin />
              </ProtectedRoute>
            } />
            <Route path='*' element={ <NotFound /> } />
          </Route>
          <Route path='*' element={ <Navigate to="/" replace /> } />
        </Routes>
      </BrowserRouter>
    </>
  )
}

export default App
