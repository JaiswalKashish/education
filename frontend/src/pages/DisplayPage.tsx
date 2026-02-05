import { useEffect, useState } from 'react';
import { api } from '../services/api';

export const DisplayPage = () => {
  const [data, setData] = useState<any>({ complaints: [], projects: [], funds: [], announcements: [] });
  const load = async () => {
    const token = (await api.get('/auth/dev-login/OFFICER')).data.token;
    api.defaults.headers.common.Authorization = `Bearer ${token}`;
    const [c,p,f,a] = await Promise.all([api.get('/complaints'), api.get('/projects'), api.get('/funds'), api.get('/announcements')]);
    setData({ complaints: c.data, projects: p.data, funds: f.data.summary || f.data, announcements: a.data });
  };
  useEffect(() => { load(); const i = setInterval(load, 15000); return () => clearInterval(i); }, []);

  return <div className='min-h-screen bg-[#0b2940] text-white p-8'>
    <h1 className='text-5xl font-bold mb-4'>Gram Seva Public Display</h1>
    <div className='grid grid-cols-4 gap-4 mb-6'>
      <div className='bg-white/10 rounded-2xl p-4'><div className='text-xl'>Complaints</div><div className='text-4xl'>{data.complaints.length}</div></div>
      <div className='bg-white/10 rounded-2xl p-4'><div className='text-xl'>Projects</div><div className='text-4xl'>{data.projects.length}</div></div>
      <div className='bg-white/10 rounded-2xl p-4'><div className='text-xl'>Funds</div><div className='text-4xl'>{data.funds.length}</div></div>
      <div className='bg-white/10 rounded-2xl p-4'><div className='text-xl'>Announcements</div><div className='text-4xl'>{data.announcements.length}</div></div>
    </div>
    <div className='grid md:grid-cols-2 gap-4'>
      <div className='bg-white/10 rounded-2xl p-4'><h2 className='text-2xl mb-2'>Live Complaints</h2>{data.complaints.slice(0,6).map((c:any)=><div key={c.id}>{c.id} • {c.status} • {c.village}</div>)}</div>
      <div className='bg-white/10 rounded-2xl p-4'><h2 className='text-2xl mb-2'>Infrastructure Progress</h2>{data.projects.slice(0,6).map((p:any)=><div key={p.id}>{p.name} - {p.progress}%</div>)}</div>
    </div>
  </div>;
};
