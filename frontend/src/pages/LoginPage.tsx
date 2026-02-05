import { Lock, User2 } from 'lucide-react';
import { FormEvent, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { api } from '../services/api';
import { useAuthStore } from '../store/auth';

export const LoginPage = () => {
  const { t, i18n } = useTranslation();
  const [username, setUsername] = useState('admin');
  const [password, setPassword] = useState('admin123');
  const [error, setError] = useState('');
  const setAuth = useAuthStore((s) => s.setAuth);
  const navigate = useNavigate();

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    try {
      const { data } = await api.post('/auth/login', { username, password });
      setAuth(data.token, data.user);
      navigate('/dashboard');
    } catch {
      setError('Invalid credentials, please check user and password.');
    }
  };

  const devLogin = async (role: 'ADMIN'|'STAFF'|'OFFICER') => {
    const { data } = await api.get(`/auth/dev-login/${role}`);
    setAuth(data.token, data.user);
    navigate('/dashboard');
  };

  return <div className='min-h-screen bg-gradient-to-br from-primary via-[#124f58] to-[#1e2a5c] flex items-center justify-center p-4'>
    <div className='w-full max-w-md bg-white/95 rounded-3xl shadow-2xl p-8 animate-pulse'>
      <h1 className='text-3xl font-bold text-primary mb-1'>Gram Seva</h1>
      <p className='text-gray-600 mb-4'>Official Panchayat Access</p>
      <div className='flex gap-2 mb-4'>{['en','ta','hi'].map(l=><button key={l} onClick={()=>i18n.changeLanguage(l)} className='px-3 py-1 rounded bg-gray-100'>{l.toUpperCase()}</button>)}</div>
      <form onSubmit={submit} className='space-y-4'>
        <div className='relative'><User2 className='absolute left-3 top-3 text-gray-400'/><input className='w-full border rounded-xl p-3 pl-10' value={username} onChange={e=>setUsername(e.target.value)} placeholder='Username'/></div>
        <div className='relative'><Lock className='absolute left-3 top-3 text-gray-400'/><input type='password' className='w-full border rounded-xl p-3 pl-10' value={password} onChange={e=>setPassword(e.target.value)} placeholder='Password'/></div>
        {error && <p className='text-red-600 text-sm'>{error}</p>}
        <button className='big-btn w-full bg-accent'>{t('login')}</button>
      </form>
      <div className='mt-4 text-sm'>Dev mode quick login:</div>
      <div className='mt-2 grid grid-cols-3 gap-2'>
        <button onClick={()=>devLogin('ADMIN')} className='rounded-lg bg-primary text-white py-2'>Admin</button>
        <button onClick={()=>devLogin('STAFF')} className='rounded-lg bg-[#0077b6] text-white py-2'>Staff</button>
        <button onClick={()=>devLogin('OFFICER')} className='rounded-lg bg-[#7b2cbf] text-white py-2'>Officer</button>
      </div>
    </div>
  </div>;
};
