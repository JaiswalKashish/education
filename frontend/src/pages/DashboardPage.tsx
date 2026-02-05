import { useEffect, useMemo, useState } from 'react';
import { useAuthStore } from '../store/auth';
import { api } from '../services/api';
import { Bar, BarChart, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';

export const DashboardPage = () => {
  const { user, logout } = useAuthStore();
  const [stats, setStats] = useState<any>();
  const [complaints, setComplaints] = useState<any[]>([]);
  const [schemes, setSchemes] = useState<any[]>([]);
  const [apps, setApps] = useState<any[]>([]);
  const [projects, setProjects] = useState<any[]>([]);
  const [funds, setFunds] = useState<any>([]);
  const [audit, setAudit] = useState<any[]>([]);
  const [newComplaint, setNewComplaint] = useState({title:'',description:'',category:'Water',department:'PWD',priority:'Medium',village:'Perumalpuram',area:'Ward 1',slaHours:24});
  const [newApp, setNewApp] = useState({schemeId:'SCH-1',name:'',age:30,gender:'Female',incomeRange:'0-2L',category:'General',aadhaar:''});

  const load = async () => {
    const [s,c,sc,ap,p,f] = await Promise.all([api.get('/dashboard/stats'), api.get('/complaints'), api.get('/schemes'), api.get('/scheme-applications'), api.get('/projects'), api.get('/funds')]);
    setStats(s.data); setComplaints(c.data); setSchemes(sc.data); setApps(ap.data.list || ap.data); setProjects(p.data); setFunds(f.data.summary || f.data);
    if (user?.role === 'ADMIN') setAudit((await api.get('/audit-logs')).data);
  };

  useEffect(()=>{ load(); const i=setInterval(load, 20000); return ()=>clearInterval(i); },[]);
  const complaintByStatus = useMemo(()=>Object.entries(complaints.reduce((a,c)=>{a[c.status]=(a[c.status]||0)+1;return a;},{} as Record<string,number>)).map(([name,value])=>({name,value})),[complaints]);
  const updateComplaint = async (id:string,status:string) => { await api.patch(`/complaints/${id}/status`,{status}); load(); };
  const updateApp = async (id:string,status:string)=>{ await api.patch(`/scheme-applications/${id}/status`,{status}); load(); };
  const createComplaint = async () => { await api.post('/complaints', newComplaint); setNewComplaint({...newComplaint,title:'',description:''}); load(); };
  const applyScheme = async () => { await api.post('/scheme-applications', newApp); setNewApp({...newApp,name:'',aadhaar:''}); load(); };

  return <div className='min-h-screen bg-soft p-4 md:p-8'>
    <header className='card flex justify-between items-center mb-4'><div><h1 className='text-2xl font-bold text-primary'>Gram Seva {user?.role} Dashboard</h1><p>Welcome, {user?.name}</p></div><button className='big-btn bg-red-500' onClick={logout}>Logout</button></header>
    <section className='grid md:grid-cols-4 gap-4 mb-4'>{[['Complaints',stats?.complaintsTotal],['SLA Violations',stats?.delayed],['Active Schemes',stats?.activeSchemes],['Projects',stats?.projects]].map(([k,v])=><div key={k} className='card'><p className='text-gray-500'>{k}</p><p className='text-3xl font-bold'>{v ?? '-'}</p></div>)}</section>
    <section className='grid lg:grid-cols-2 gap-4 mb-4'>
      <div className='card h-72'><h2 className='font-semibold mb-2'>Complaint Status</h2><ResponsiveContainer><PieChart><Pie data={complaintByStatus} dataKey='value' nameKey='name' fill='#0C3C60' label /><Tooltip/></PieChart></ResponsiveContainer></div>
      <div className='card h-72'><h2 className='font-semibold mb-2'>Staff Resolutions</h2><ResponsiveContainer><BarChart data={stats?.staffPerformance||[]}><XAxis dataKey='name'/><YAxis/><Tooltip/><Bar dataKey='resolved' fill='#7ABF8E'/></BarChart></ResponsiveContainer></div>
    </section>
    <section className='grid lg:grid-cols-2 gap-4'>
      <div className='card'><h2 className='font-semibold mb-2'>Complaints</h2><div className='max-h-64 overflow-auto space-y-2'>{complaints.map(c=><div key={c.id} className='border rounded p-2'><div className='font-medium'>{c.id} - {c.title}</div><div className='text-sm'>{c.village}/{c.area} • {c.status}</div>{user?.role!=='OFFICER' && <div className='mt-2 flex gap-2'>{['Pending','In Progress','Resolved'].map(s=><button key={s} onClick={()=>updateComplaint(c.id,s)} className='px-2 py-1 rounded bg-gray-100'>{s}</button>)}</div>}</div>)}</div></div>
      <div className='card'><h2 className='font-semibold mb-2'>Scheme Applications</h2><div className='max-h-64 overflow-auto space-y-2'>{apps.map((a:any)=><div key={a.id} className='border rounded p-2'><div>{a.name} - {a.status}</div>{user?.role!=='OFFICER' && <div className='flex gap-2 mt-2'>{['Under Review','Approved','Rejected'].map(s=><button key={s} onClick={()=>updateApp(a.id,s)} className='px-2 py-1 bg-gray-100 rounded'>{s}</button>)}</div>}</div>)}</div></div>
    </section>
    {user?.role!=='OFFICER' && <section className='grid lg:grid-cols-2 gap-4 mt-4'>
      <div className='card'><h2 className='font-semibold mb-2'>Register Complaint</h2><div className='grid gap-2'><input className='border rounded p-2' placeholder='Title' value={newComplaint.title} onChange={e=>setNewComplaint({...newComplaint,title:e.target.value})}/><textarea className='border rounded p-2' placeholder='Description' value={newComplaint.description} onChange={e=>setNewComplaint({...newComplaint,description:e.target.value})}/><button onClick={createComplaint} className='big-btn bg-accent'>Submit Complaint</button></div></div>
      <div className='card'><h2 className='font-semibold mb-2'>Apply for Scheme</h2><div className='grid gap-2'><select className='border rounded p-2' value={newApp.schemeId} onChange={e=>setNewApp({...newApp,schemeId:e.target.value})}>{schemes.map(s=><option key={s.id} value={s.id}>{s.name}</option>)}</select><input className='border rounded p-2' placeholder='Applicant Name' value={newApp.name} onChange={e=>setNewApp({...newApp,name:e.target.value})}/><input className='border rounded p-2' placeholder='Aadhaar/ID' value={newApp.aadhaar} onChange={e=>setNewApp({...newApp,aadhaar:e.target.value})}/><button onClick={applyScheme} className='big-btn bg-primary'>Apply</button></div></div>
    </section>}
    <section className='grid lg:grid-cols-2 gap-4 mt-4'>
      <div className='card'><h2 className='font-semibold'>Schemes</h2>{schemes.map(s=><div key={s.id} className='border rounded p-2 my-2'><div className='font-medium'>{s.name} ({s.status})</div><p className='text-sm'>{s.description}</p><p className='text-xs'>Eligibility: {s.eligibility}; Benefits: {s.benefits}; Deadline: {s.deadline}</p></div>)}</div>
      <div className='card'><h2 className='font-semibold'>Infrastructure Projects</h2>{projects.map(p=><div key={p.id} className='border rounded p-2 my-2'><div className='font-medium'>{p.name}</div><p className='text-xs'>{p.description} • {p.village}/{p.area}</p><div className='w-full bg-gray-100 rounded-full h-3 mt-1'><div className='h-3 rounded-full bg-greenSoft' style={{width:`${p.progress}%`}}/></div><p className='text-xs'>₹{p.amountSpent} spent / ₹{p.totalBudget} | Remaining ₹{p.remainingAmount}</p></div>)}</div>
    </section>
    <section className='card mt-4'><h2 className='font-semibold'>Fund Transparency</h2><div className='grid md:grid-cols-2 gap-2'>{(Array.isArray(funds)?funds:[]).map((f:any)=><div key={f.id||f.village} className='border rounded p-2 text-sm'>{f.village} {f.area?`/ ${f.area}`:''} • Allocated ₹{f.allocated} • Spent ₹{f.spent} • Remaining ₹{f.remaining}</div>)}</div></section>
    {user?.role==='ADMIN' && <section className='card mt-4'><h2 className='font-semibold'>Audit Logs</h2><div className='max-h-48 overflow-auto'>{audit.map(a=><div key={a.id} className='text-sm border-b py-1'>{a.timestamp} - {a.action} {a.entity} ({a.entityId})</div>)}</div></section>}
  </div>;
};
