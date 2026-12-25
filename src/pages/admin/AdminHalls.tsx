import { useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import AdminPageHeader from '../../components/admin/AdminPageHeader'
import { isMockApi, requestApi } from '../../api/client'

type Hall={id:string;name:string;sortOrder:number;capacity:number|null;building:string|null;floor:string|null;equipment:string[];usageRules:string|null;allowedRoles:string[];accessRule:string|null;isActive:boolean;isUnderMaintenance:boolean}
type HallForm={name:string;sortOrder:number;capacity:string;building:string;floor:string;equipment:string;usageRules:string;allowedRoles:string;accessRule:string;isActive:boolean;isUnderMaintenance:boolean}
const empty:HallForm={name:'',sortOrder:9,capacity:'',building:'',floor:'',equipment:'',usageRules:'',allowedRoles:'',accessRule:'',isActive:true,isUnderMaintenance:false}
function fromHall(h:Hall):HallForm{return{name:h.name,sortOrder:h.sortOrder,capacity:h.capacity==null?'':String(h.capacity),building:h.building??'',floor:h.floor??'',equipment:h.equipment.join(', '),usageRules:h.usageRules??'',allowedRoles:h.allowedRoles.join(', '),accessRule:h.accessRule??'',isActive:h.isActive,isUnderMaintenance:h.isUnderMaintenance}}
function toPayload(v:HallForm){return{name:v.name.trim(),sortOrder:Number(v.sortOrder),capacity:v.capacity.trim()?Number(v.capacity):null,building:v.building.trim()||null,floor:v.floor.trim()||null,equipment:v.equipment.split(',').map(x=>x.trim()).filter(Boolean),usageRules:v.usageRules.trim()||null,allowedRoles:v.allowedRoles.split(',').map(x=>x.trim()).filter(Boolean),accessRule:v.accessRule.trim()||null,isActive:v.isActive,isUnderMaintenance:v.isUnderMaintenance}}
export default function AdminHalls(){
  const client=useQueryClient()
  const [drafts,setDrafts]=useState<Record<string,HallForm>>({})
  const [newHall,setNewHall]=useState<HallForm>(empty)
  const query=useQuery({queryKey:['admin-halls'],queryFn:()=>isMockApi?Promise.resolve([] as Hall[]):requestApi<Hall[]>('/api/rooms')})
  const create=useMutation({mutationFn:()=>requestApi<Hall>('/api/rooms',{method:'POST',body:JSON.stringify(toPayload(newHall))}),onSuccess:()=>{setNewHall(empty);void client.invalidateQueries({queryKey:['admin-halls']});void client.invalidateQueries({queryKey:['rooms']})}})
  const update=useMutation({mutationFn:({id,value}:{id:string;value:HallForm})=>requestApi<Hall>(`/api/rooms/${id}`,{method:'PUT',body:JSON.stringify(toPayload(value))}),onSuccess:()=>{setDrafts({});void client.invalidateQueries({queryKey:['admin-halls']});void client.invalidateQueries({queryKey:['rooms']})}})
  if(query.isPending)return <p className="p-lg">Zallar yüklənir…</p>
  if(query.isError)return <p role="alert" className="p-lg text-primary">Zal məlumatları yüklənmədi. Sistem administratoru hesabını yoxlayın.</p>
  const halls=query.data??[]
  const fields=(value:HallForm,setValue:(next:HallForm)=>void)=><div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-sm">
    <input required value={value.name} onChange={e=>setValue({...value,name:e.target.value})} placeholder="Zalın adı" className="h-10 rounded border bg-surface-light dark:bg-navy px-sm"/>
    <input type="number" min="1" value={value.sortOrder} onChange={e=>setValue({...value,sortOrder:Number(e.target.value)})} placeholder="Sıra" className="h-10 rounded border bg-surface-light dark:bg-navy px-sm"/>
    <input type="number" min="1" value={value.capacity} onChange={e=>setValue({...value,capacity:e.target.value})} placeholder="Tutum (nəfər)" className="h-10 rounded border bg-surface-light dark:bg-navy px-sm"/>
    <input value={value.building} onChange={e=>setValue({...value,building:e.target.value})} placeholder="Bina" className="h-10 rounded border bg-surface-light dark:bg-navy px-sm"/>
    <input value={value.floor} onChange={e=>setValue({...value,floor:e.target.value})} placeholder="Mərtəbə" className="h-10 rounded border bg-surface-light dark:bg-navy px-sm"/>
    <input value={value.equipment} onChange={e=>setValue({...value,equipment:e.target.value})} placeholder="Avadanlıq (vergüllə)" className="h-10 rounded border bg-surface-light dark:bg-navy px-sm"/>
    <input value={value.allowedRoles} onChange={e=>setValue({...value,allowedRoles:e.target.value})} placeholder="İcazəli rol açarları (vergüllə; boş = məhdudiyyət yoxdur)" className="h-10 rounded border bg-surface-light dark:bg-navy px-sm md:col-span-2"/>
    <input value={value.usageRules} onChange={e=>setValue({...value,usageRules:e.target.value})} placeholder="İstifadə qaydaları" className="h-10 rounded border bg-surface-light dark:bg-navy px-sm"/>
    <input value={value.accessRule} onChange={e=>setValue({...value,accessRule:e.target.value})} placeholder="Giriş qaydası" className="h-10 rounded border bg-surface-light dark:bg-navy px-sm"/>
    <div className="flex flex-wrap items-center gap-md"><label className="inline-flex items-center gap-xs text-sm"><input type="checkbox" checked={value.isActive} onChange={e=>setValue({...value,isActive:e.target.checked})}/>Aktiv</label><label className="inline-flex items-center gap-xs text-sm"><input type="checkbox" checked={value.isUnderMaintenance} onChange={e=>setValue({...value,isUnderMaintenance:e.target.checked})}/>Təmirdə / bağlı</label></div>
  </div>
  return <>
    <AdminPageHeader titleKey="navRooms" subtitleKey="adminSettingsSubtitle"/>
    <section className="bg-surface dark:bg-navy-elevated border border-border-subtle dark:border-border-dark rounded p-lg flex flex-col gap-md"><h2 className="font-title text-title-lg">Yeni zal əlavə et</h2>
      {fields(newHall,setNewHall)}
      <button type="button" disabled={isMockApi||create.isPending||!newHall.name.trim()} onClick={()=>create.mutate()} className="self-start h-11 rounded bg-primary text-on-primary px-lg disabled:opacity-40">Zal yarat</button>
      {create.isError&&<p role="alert" className="text-sm text-primary">Zal yaradılmadı.</p>}
    </section>
    <section className="flex flex-col gap-md">{[...halls].sort((a,b)=>a.sortOrder-b.sortOrder).map(hall=>{const value=drafts[hall.id]??fromHall(hall);return <article key={hall.id} className="bg-surface dark:bg-navy-elevated border border-border-subtle dark:border-border-dark rounded p-lg flex flex-col gap-md">
      <div className="flex flex-wrap items-center justify-between gap-sm"><h2 className="font-title text-title-lg text-navy dark:text-on-navy">{hall.sortOrder}. {hall.name}</h2><span className="text-xs text-secondary-text">{hall.isUnderMaintenance?'Təmirdə':hall.isActive?'Aktiv':'Deaktiv'}</span></div>
      {fields(value,next=>setDrafts({...drafts,[hall.id]:next}))}
      <button type="button" disabled={isMockApi||!drafts[hall.id]||update.isPending} onClick={()=>update.mutate({id:hall.id,value})} className="self-start h-10 rounded bg-primary text-on-primary px-lg disabled:opacity-40">Dəyişiklikləri saxla</button>
    </article>})}</section>
    {update.isError&&<p role="alert" className="text-sm text-primary">Zal məlumatı yenilənmədi.</p>}
  </>
}
