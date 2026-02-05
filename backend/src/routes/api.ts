import { Router } from 'express';
import bcrypt from 'bcrypt';
import { v4 as uuid } from 'uuid';
import { authRequired, AuthRequest, roleRequired, signToken } from '../middleware/auth.js';
import { store } from '../db/store.js';

export const api = Router();

api.post('/auth/login', async (req, res) => {
  const { username, password } = req.body;
  const user = store.users.find((u) => u.username === username);
  if (!user || !(await bcrypt.compare(password, user.passwordHash))) return res.status(401).json({ message: 'Invalid credentials' });
  const token = signToken({ id: user.id, role: user.role, name: user.name, areas: user.areas });
  return res.json({ token, user: { id: user.id, role: user.role, name: user.name, areas: user.areas } });
});

api.get('/auth/dev-login/:role', (req, res) => {
  const role = (req.params.role || '').toUpperCase();
  const user = store.users.find((u) => u.role === role);
  if (!user) return res.status(404).json({ message: 'Role not found' });
  const token = signToken({ id: user.id, role: user.role, name: user.name, areas: user.areas });
  return res.json({ token, user: { id: user.id, role: user.role, name: user.name, areas: user.areas } });
});

api.get('/dashboard/stats', authRequired, (req: AuthRequest, res) => {
  const mine = req.user?.role === 'STAFF' ? store.complaints.filter(c=> c.assignedTo===req.user?.id || c.createdBy===req.user?.id) : store.complaints;
  const delayed = mine.filter(c => c.status !== 'Resolved' && (Date.now() - new Date(c.createdAt).getTime())/36e5 > c.slaHours).length;
  const budgetAllocated = store.funds.reduce((a,f)=>a+f.allocated,0);
  const budgetSpent = store.funds.reduce((a,f)=>a+f.spent,0);
  res.json({
    complaintsTotal: mine.length,
    delayed,
    activeSchemes: store.schemes.filter(s=>s.status==='Active').length,
    projects: store.projects.length,
    budgetAllocated,
    budgetSpent,
    staffPerformance: store.users.filter(u=>u.role==='STAFF').map(s=>({name:s.name,resolved:store.complaints.filter(c=>c.assignedTo===s.id && c.status==='Resolved').length}))
  });
});

api.get('/complaints', authRequired, (req: AuthRequest, res) => {
  const user = req.user!;
  if (user.role === 'STAFF') return res.json(store.complaints.filter(c => c.assignedTo === user.id || c.createdBy===user.id));
  return res.json(store.complaints);
});

api.post('/complaints', authRequired, roleRequired('ADMIN','STAFF'), (req: AuthRequest, res) => {
  const user = req.user!;
  const id = `CMP-${Math.floor(1000 + Math.random()*9000)}`;
  const c = {...req.body,id,createdBy:user.id,status:'Pending',createdAt:new Date().toISOString(),history:[{status:'Pending',at:new Date().toISOString(),by:user.id}]};
  store.complaints.unshift(c);
  store.addAudit(user.id,user.role,'CREATE','Complaint',id,{title:c.title});
  res.status(201).json(c);
});

api.patch('/complaints/:id/status', authRequired, roleRequired('ADMIN','STAFF'), (req: AuthRequest, res) => {
  const c = store.complaints.find(x=>x.id===req.params.id);
  if (!c) return res.status(404).json({message:'Not found'});
  const user=req.user!;
  if (user.role==='STAFF' && c.assignedTo!==user.id) return res.status(403).json({message:'Not assigned'});
  c.status = req.body.status;
  c.history.push({status:req.body.status,at:new Date().toISOString(),by:user.id,note:req.body.note});
  store.addAudit(user.id,user.role,'UPDATE_STATUS','Complaint',c.id,{status:c.status});
  res.json(c);
});

api.post('/complaints/:id/assign', authRequired, roleRequired('ADMIN'), (req: AuthRequest, res) => {
  const c=store.complaints.find(x=>x.id===req.params.id); if(!c) return res.status(404).json({message:'Not found'});
  c.assignedTo=req.body.staffId;
  store.addAudit(req.user!.id,req.user!.role,'ASSIGN','Complaint',c.id,{staffId:req.body.staffId});
  res.json(c);
});

api.get('/schemes', authRequired, (_req,res)=>res.json(store.schemes));
api.post('/schemes', authRequired, roleRequired('ADMIN'), (req: AuthRequest,res)=>{ const s={id:`SCH-${Date.now()}`,...req.body}; store.schemes.unshift(s); store.addAudit(req.user!.id,req.user!.role,'CREATE','Scheme',s.id);res.status(201).json(s); });
api.put('/schemes/:id', authRequired, roleRequired('ADMIN'), (req: AuthRequest,res)=>{ const s=store.schemes.find(x=>x.id===req.params.id); if(!s) return res.status(404).json({message:'Not found'}); Object.assign(s,req.body); store.addAudit(req.user!.id,req.user!.role,'UPDATE','Scheme',s.id);res.json(s);});

api.get('/scheme-applications', authRequired, (req: AuthRequest,res)=>{
  if(req.user?.role==='OFFICER') {
    const trend = store.applications.reduce<Record<string,number>>((a,c)=>{a[c.status]=(a[c.status]||0)+1;return a;},{});
    return res.json({trend, list: store.applications});
  }
  res.json(store.applications);
});
api.post('/scheme-applications', authRequired, roleRequired('ADMIN','STAFF'), (req: AuthRequest,res)=>{ const app={id:`APP-${Date.now()}`,...req.body,status:'Applied',createdAt:new Date().toISOString()}; store.applications.unshift(app); store.addAudit(req.user!.id,req.user!.role,'APPLY','SchemeApplication',app.id,{schemeId:app.schemeId}); res.status(201).json(app);});
api.patch('/scheme-applications/:id/status', authRequired, roleRequired('ADMIN','STAFF'), (req: AuthRequest,res)=>{ const a=store.applications.find(x=>x.id===req.params.id); if(!a)return res.status(404).json({message:'Not found'}); a.status=req.body.status; a.updatedBy=req.user!.id; store.addAudit(req.user!.id,req.user!.role,'UPDATE_STATUS','SchemeApplication',a.id,{status:a.status}); res.json(a);});

api.get('/projects', authRequired, (_req,res)=>res.json(store.projects.map(p=>({...p,remainingAmount:p.totalBudget-p.amountSpent}))));
api.post('/projects', authRequired, roleRequired('ADMIN'), (req: AuthRequest,res)=>{const p={id:`PRJ-${Date.now()}`,...req.body}; store.projects.unshift(p); store.addAudit(req.user!.id,req.user!.role,'CREATE','Project',p.id); res.status(201).json(p);});
api.put('/projects/:id', authRequired, roleRequired('ADMIN'), (req: AuthRequest,res)=>{const p=store.projects.find(x=>x.id===req.params.id);if(!p)return res.status(404).json({message:'Not found'});Object.assign(p,req.body); store.addAudit(req.user!.id,req.user!.role,'UPDATE','Project',p.id);res.json(p);});
api.patch('/projects/:id/progress', authRequired, roleRequired('ADMIN','STAFF'), (req: AuthRequest,res)=>{const p=store.projects.find(x=>x.id===req.params.id);if(!p)return res.status(404).json({message:'Not found'}); p.progress=req.body.progress??p.progress; p.amountSpent=req.body.amountSpent??p.amountSpent; p.status=req.body.status??p.status; store.addAudit(req.user!.id,req.user!.role,'PROGRESS','Project',p.id); res.json({...p,remainingAmount:p.totalBudget-p.amountSpent});});

api.get('/funds', authRequired, (req: AuthRequest,res)=>{
  if(req.user?.role==='STAFF') return res.json(store.funds.filter(f=>req.user!.areas.includes(f.area)).map(f=>({...f,remaining:f.allocated-f.spent})));
  if(req.user?.role==='OFFICER') {
    const byVillage = Object.values(store.funds.reduce<Record<string,{village:string;allocated:number;spent:number}>>((a,f)=>{a[f.village]=a[f.village]||{village:f.village,allocated:0,spent:0};a[f.village].allocated+=f.allocated;a[f.village].spent+=f.spent;return a;},{})).map(v=>({...v,remaining:v.allocated-v.spent}));
    return res.json({summary:byVillage});
  }
  return res.json(store.funds.map(f=>({...f,remaining:f.allocated-f.spent})));
});

api.post('/funds', authRequired, roleRequired('ADMIN'), (req: AuthRequest,res)=>{const f={id:`FND-${Date.now()}`,...req.body,updatedAt:new Date().toISOString()}; store.funds.unshift(f); store.addAudit(req.user!.id,req.user!.role,'CREATE','Fund',f.id); res.status(201).json(f);});

api.get('/audit-logs', authRequired, roleRequired('ADMIN'), (_req,res)=>res.json(store.audit));
api.get('/announcements', (_req,res)=>res.json(store.announcements));
