import { useState } from 'react';
import LoginPage from './pages/LoginPage'; import RegisterPage from './pages/RegisterPage';
export default function App(){const[page,setPage]=useState('login');return page==='login'?<LoginPage onRegister={()=>setPage('register')}/>:<RegisterPage onLogin={()=>setPage('login')}/>}
