import { create } from 'zustand';

type User = { id: string; role: 'ADMIN'|'STAFF'|'OFFICER'; name: string; areas: string[] };
interface AuthState { token: string | null; user: User | null; setAuth: (token:string,user:User)=>void; logout:()=>void; }

export const useAuthStore = create<AuthState>((set) => ({ token: null, user: null, setAuth: (token,user)=>set({token,user}), logout: ()=>set({token:null,user:null}) }));
