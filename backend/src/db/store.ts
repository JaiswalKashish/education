import bcrypt from 'bcrypt';
import { v4 as uuid } from 'uuid';
import { Announcement, AuditLog, Complaint, ComplaintStatus, FundRecord, Project, Role, Scheme, SchemeApplication, User } from '../types/models.js';

const now = () => new Date().toISOString();

export class Store {
  users: User[] = [];
  complaints: Complaint[] = [];
  schemes: Scheme[] = [];
  applications: SchemeApplication[] = [];
  projects: Project[] = [];
  funds: FundRecord[] = [];
  audit: AuditLog[] = [];
  announcements: Announcement[] = [];

  async seed() {
    if (this.users.length) return;
    const adminPass = await bcrypt.hash('admin123', 10);
    const staffPass = await bcrypt.hash('staff123', 10);
    const offPass = await bcrypt.hash('officer123', 10);
    const admin: User = { id: uuid(), name: 'Anita Devi', username: 'admin', passwordHash: adminPass, role: 'ADMIN', areas: ['All'] };
    const staff1: User = { id: uuid(), name: 'Ravi Kumar', username: 'staff1', passwordHash: staffPass, role: 'STAFF', areas: ['Ward 1','Ward 2'] };
    const staff2: User = { id: uuid(), name: 'Meena', username: 'staff2', passwordHash: staffPass, role: 'STAFF', areas: ['Ward 3','Ward 4'] };
    const officer: User = { id: uuid(), name: 'Officer Priya', username: 'officer', passwordHash: offPass, role: 'OFFICER', areas: ['All'] };
    this.users.push(admin, staff1, staff2, officer);

    const villages = ['Perumalpuram','Kaveri Nagar','Thendral','Marutham'];
    const areas = ['Ward 1','Ward 2','Ward 3','Ward 4'];
    for (let i=0;i<11;i++) {
      const status: ComplaintStatus = i%3===0?'Pending':i%3===1?'In Progress':'Resolved';
      const createdAt = new Date(Date.now()-i*36e5).toISOString();
      this.complaints.push({
        id: `CMP-${1000+i}`,
        title: `Issue ${i+1}`,
        description: `Public issue report ${i+1}`,
        category: ['Water','Road','Sanitation'][i%3],
        department: ['PWD','Health','Rural Dev'][i%3],
        priority: (['Low','Medium','High'] as const)[i%3],
        village: villages[i%4],
        area: areas[i%4],
        createdBy: staff1.id,
        assignedTo: i%2?staff1.id:staff2.id,
        status,
        createdAt,
        slaHours: 24,
        history:[{status:'Pending',at:createdAt,by:staff1.id}, ...(status!=='Pending'?[{status:'In Progress',at:now(),by:staff2.id}]:[]), ...(status==='Resolved'?[{status:'Resolved',at:now(),by:staff2.id}]:[])]
      });
    }
    this.schemes = [
      ['PM Awas Yojana','Housing support for rural poor','BPL families','Subsidized pucca home'],
      ['MNREGA Employment','100-day rural employment guarantee','Adult job seekers','Wage employment'],
      ['Old Age Pension','Monthly pension for elderly citizens','Age above 60 & low income','Monthly pension support'],
      ['Ujjwala LPG','Free LPG connection support','Women in low-income households','Clean fuel connection'],
      ['Kisan Samman Nidhi','Income support for small farmers','Small/marginal farmers','Direct income transfer'],
      ['Scholarship Rural Girls','Education grant for girl students','Girls in govt schools','Annual scholarship']
    ].map((s,i)=>({id:`SCH-${i+1}`,name:s[0],description:s[1],eligibility:s[2],benefits:s[3],deadline:new Date(Date.now()+i*86400000*30).toISOString().slice(0,10),status:i===5?'Closed':'Active'}));

    this.projects = [
      ['Main Road Repair','Road resurfacing for market access','Perumalpuram','Ward 1',500000,220000,45,'In Progress'],
      ['Water Tank Upgrade','Increase clean drinking water capacity','Kaveri Nagar','Ward 2',800000,400000,58,'In Progress'],
      ['Drainage Modernization','Flood mitigation and sanitation improvement','Thendral','Ward 3',300000,290000,92,'Near Completion'],
      ['School Building Extension','Additional classrooms and toilets','Marutham','Ward 4',1200000,650000,54,'In Progress'],
      ['Streetlight Solar Project','Install energy-efficient street lighting','Perumalpuram','Ward 2',450000,150000,35,'In Progress']
    ].map((p,i)=>({id:`PRJ-${i+1}`,name:p[0] as string,description:p[1] as string,village:p[2] as string,area:p[3] as string,startDate:'2025-01-01',expectedCompletion:'2026-03-31',totalBudget:p[4] as number,amountSpent:p[5] as number,progress:p[6] as number,status:p[7] as string}));

    this.funds = this.projects.map((p,i)=>({id:`FND-${i+1}`,village:p.village,area:p.area,projectId:p.id,source:['State Grant','Central Grant','District Fund'][i%3],allocated:p.totalBudget,spent:p.amountSpent,updatedAt:now()}));
    this.announcements = [
      {id:uuid(),text:'Gram Sabha meeting on Sunday at Panchayat Hall',level:'info'},
      {id:uuid(),text:'Water supply interruption in Ward 3 tomorrow',level:'warning'}
    ];
  }

  addAudit(actorId: string, actorRole: Role, action: string, entity: string, entityId: string, meta?: Record<string, unknown>) {
    this.audit.unshift({id: uuid(), actorId, actorRole, action, entity, entityId, timestamp: now(), meta});
  }
}

export const store = new Store();
