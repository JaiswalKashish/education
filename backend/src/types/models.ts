export type Role = 'ADMIN' | 'STAFF' | 'OFFICER';
export type ComplaintStatus = 'Pending' | 'In Progress' | 'Resolved';
export type SchemeStatus = 'Active' | 'Closed';
export type AppStatus = 'Applied' | 'Under Review' | 'Approved' | 'Rejected';

export interface User { id: string; name: string; username: string; passwordHash: string; role: Role; areas: string[]; }
export interface ComplaintHistory { status: ComplaintStatus; at: string; by: string; note?: string; }
export interface Complaint {
  id: string; title: string; description: string; category: string; department: string; priority: 'Low'|'Medium'|'High';
  village: string; area: string; createdBy: string; assignedTo?: string; status: ComplaintStatus; createdAt: string; slaHours: number; history: ComplaintHistory[];
}
export interface Scheme { id: string; name: string; description: string; eligibility: string; benefits: string; deadline: string; status: SchemeStatus; }
export interface SchemeApplication { id: string; schemeId: string; name: string; age: number; gender: string; incomeRange: string; category: string; aadhaar: string; status: AppStatus; createdAt: string; updatedBy?: string; }
export interface Project {
 id: string; name: string; description: string; village: string; area: string; startDate: string; expectedCompletion: string; totalBudget: number; amountSpent: number; progress: number; status: string;
}
export interface FundRecord { id: string; village: string; area: string; projectId?: string; source: string; allocated: number; spent: number; updatedAt: string; }
export interface AuditLog { id: string; actorId: string; actorRole: Role; action: string; entity: string; entityId: string; timestamp: string; meta?: Record<string, unknown>; }
export interface Announcement { id: string; text: string; level: 'info'|'warning'; }
