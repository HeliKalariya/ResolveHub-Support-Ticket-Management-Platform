import api from './api'; import type {Stats} from '../types'; export const stats=()=>api.get<Stats>('/dashboard/stats').then(r=>r.data);
