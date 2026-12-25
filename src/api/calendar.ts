import { listReservations } from './reservations'
import { isMockApi, requestApi } from './client'
import type { Reservation } from '../types/reservation'

type CalendarDto = {
  id:string; hallId:string; hall:string; applicant:string; department:string; eventName:string; purpose:string
  date:string; startTime:string; endTime:string; status:Reservation['status']; priority:Reservation['priority']
  attendeeCount:number; needsSound:boolean; needsMedia:boolean
}
export async function listCalendar(from:string,to:string,hallId?:string):Promise<Reservation[]> {
  if (isMockApi) {
    const rows=await listReservations()
    return rows.filter(row=>row.date>=from&&row.date<=to&&(!hallId||row.room===hallId))
  }
  const params=new URLSearchParams({from,to})
  if(hallId)params.set('hallId',hallId)
  const rows=await requestApi<CalendarDto[]>(`/api/calendar?${params.toString()}`)
  return rows.map(row=>({id:row.id,applicant:row.applicant,department:row.department,room:row.hall,location:'',date:row.date,time:`${row.startTime} – ${row.endTime}`,priority:row.priority,status:row.status,purpose:row.eventName||row.purpose,notes:`İştirakçı: ${row.attendeeCount}; Səs: ${row.needsSound?'Bəli':'Xeyr'}; Media: ${row.needsMedia?'Bəli':'Xeyr'}`}))
}
