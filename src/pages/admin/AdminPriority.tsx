import { useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import AdminPageHeader from '../../components/admin/AdminPageHeader'
import { isMockApi, requestApi } from '../../api/client'

type Role = { key: string; name: string; permissions: string[] }
type PriorityItem = { code: string; label: string; rank: number }
const defaultRoles:Role[]=[{key:'system_admin',name:'Sistem administratoru',permissions:['*']},{key:'rector',name:'Rektorluq',permissions:['calendar.read.all','reports.read','reservations.approve']},{key:'vice_rector',name:'Prorektorluq',permissions:['calendar.read.all','reports.read','reservations.approve']},{key:'dean',name:'Dekanlıq',permissions:['calendar.read.unit','reports.read.unit','reservations.approve']},{key:'department',name:'Şöbə / kafedra',permissions:['calendar.read.unit']}]
const permissionOptions = [
  ['calendar.read.all','Bütün universitet təqvimini görmək'], ['calendar.read.unit','Öz struktur vahidinin təqvimini görmək'],
  ['reports.read','Ümumi hesabatları görmək'], ['reports.read.unit','Öz struktur vahidinin hesabatını görmək'],
  ['reservations.approve','Rezervasiyaları təsdiq/rədd etmək'], ['tasks.read.all','Bütün tapşırıqları görmək'],
  ['tasks.read.assigned','Təyin edilmiş tapşırıqları görmək'], ['tasks.manage','Tapşırıq yaratmaq və təyin etmək'],
  ['tasks.update.assigned','Təyin edilmiş tapşırığın statusunu dəyişmək'],
]
export default function AdminPriority() {
  const client = useQueryClient()
  const [drafts,setDrafts] = useState<Record<string,Role>>({})
  const [newRole,setNewRole] = useState({key:'',name:''})
  const [priorityDrafts,setPriorityDrafts] = useState<PriorityItem[] | null>(null)
  const [newPriority,setNewPriority] = useState({code:'',label:'',rank:6})
  const prioritiesQuery = useQuery({queryKey:['admin-priorities'],queryFn:()=>isMockApi?Promise.resolve([{code:'P1',label:'Rektorluq',rank:1},{code:'P2',label:'Prorektorluqlar',rank:2},{code:'P3',label:'Fakültə dekanlıqları',rank:3},{code:'P4',label:'Kafedralar və şöbələr',rank:4},{code:'P5',label:'Tələbə təşkilatları',rank:5}] as PriorityItem[]):requestApi<PriorityItem[]>('/api/priorities')})
  const savePriorities = useMutation({mutationFn:(values:PriorityItem[])=>requestApi<PriorityItem[]>('/api/admin/priorities',{method:'PUT',body:JSON.stringify(values)}),onSuccess:(values)=>{setPriorityDrafts(null);client.setQueryData(['admin-priorities'],values)}})
  const rolesQuery = useQuery({queryKey:['admin-roles'],queryFn:()=>isMockApi?Promise.resolve(defaultRoles):requestApi<Role[]>('/api/admin/roles')})
  const save = useMutation({mutationFn:(role:Role)=>requestApi<Role>(`/api/admin/roles/${encodeURIComponent(role.key)}`,{method:'PUT',body:JSON.stringify({name:role.name,permissions:role.permissions})}),onSuccess:()=>{setDrafts({});void client.invalidateQueries({queryKey:['admin-roles']})}})
  const create = useMutation({mutationFn:()=>requestApi<Role>('/api/admin/roles',{method:'POST',body:JSON.stringify({key:newRole.key,name:newRole.name,permissions:[]})}),onSuccess:()=>{setNewRole({key:'',name:''});void client.invalidateQueries({queryKey:['admin-roles']})}})
  if (rolesQuery.isPending || prioritiesQuery.isPending) return <p className="p-lg">Yüklənir…</p>
  if (rolesQuery.isError || prioritiesQuery.isError) return <p role="alert" className="p-lg text-primary">Rol və prioritet məlumatları yüklənmədi. Sistem administratoru hesabı ilə daxil olun.</p>
  const roles = rolesQuery.data ?? []
  const priorities = priorityDrafts ?? prioritiesQuery.data ?? []
  return <>
    <AdminPageHeader titleKey="priorityPageHeading" subtitleKey="priorityPageSubtitle" />
    <section className="bg-surface dark:bg-navy-elevated border border-border-subtle dark:border-border-dark rounded p-lg flex flex-col gap-md">
      <h2 className="font-title text-title-lg text-navy dark:text-on-navy">P1–P5 prioritet iyerarxiyası</h2>
      <div className="flex flex-col gap-sm">{priorities.map((item)=><div key={item.code} className="grid grid-cols-[70px_minmax(0,1fr)_90px] gap-md items-center rounded border border-border-subtle dark:border-border-dark p-md">
        <span className="font-mono rounded bg-primary text-on-primary px-sm py-xs text-center">{item.code}</span>
        <input value={item.label} onChange={e=>setPriorityDrafts(priorities.map(p=>p.code===item.code?{...p,label:e.target.value}:p))} className="h-10 rounded border bg-surface-light dark:bg-navy px-md" aria-label={item.code+' label'} />
        <input type="number" min="1" value={item.rank} onChange={e=>setPriorityDrafts(priorities.map(p=>p.code===item.code?{...p,rank:Number(e.target.value)}:p))} className="h-10 rounded border bg-surface-light dark:bg-navy px-sm" aria-label={item.code+' rank'} />
      </div>)}</div>
      <form onSubmit={e=>{e.preventDefault();setPriorityDrafts([...priorities,{code:newPriority.code.trim().toUpperCase(),label:newPriority.label.trim(),rank:newPriority.rank}]);setNewPriority({code:'',label:'',rank:priorities.length+1})}} className="grid grid-cols-1 md:grid-cols-[1fr_2fr_100px_auto] gap-sm border-t border-border-subtle pt-md">
        <input required value={newPriority.code} onChange={e=>setNewPriority({...newPriority,code:e.target.value})} placeholder="P6" className="h-10 rounded border bg-surface-light dark:bg-navy px-sm"/>
        <input required value={newPriority.label} onChange={e=>setNewPriority({...newPriority,label:e.target.value})} placeholder="Yeni prioritet səviyyəsinin adı" className="h-10 rounded border bg-surface-light dark:bg-navy px-sm"/>
        <input required type="number" min="1" value={newPriority.rank} onChange={e=>setNewPriority({...newPriority,rank:Number(e.target.value)})} className="h-10 rounded border bg-surface-light dark:bg-navy px-sm"/>
        <button type="submit" className="h-10 rounded border border-primary text-primary px-md">Səviyyə əlavə et</button>
      </form>
      <div className="flex flex-wrap items-center justify-between gap-md"><p className="text-sm text-secondary-text">Kiçik rank daha yüksək prioritetdir. Eyni rank-a icazə verilmir.</p><button type="button" disabled={isMockApi||savePriorities.isPending||!priorityDrafts} onClick={()=>savePriorities.mutate(priorities)} className="h-11 rounded bg-primary text-on-primary px-lg disabled:opacity-40">Prioritetləri yadda saxla</button></div>
      {savePriorities.isError&&<p role="alert" className="text-sm text-primary">Prioritetlər yadda saxlanılmadı. Rank dəyərləri unikal və müsbət olmalıdır.</p>}
      <p className="text-sm text-secondary-text">Təsdiq səlahiyyəti ayrıca rol icazəsi ilə idarə olunur; yüksək prioritet avtomatik təsdiq hüququ vermir.</p>
    </section>
    <section className="bg-surface dark:bg-navy-elevated border border-border-subtle dark:border-border-dark rounded p-lg flex flex-col gap-lg">
      <div><h2 className="font-title text-title-lg text-navy dark:text-on-navy">Dinamik rollar və icazələr</h2><p className="text-sm text-secondary-text mt-xs">Dəyişikliklər növbəti giriş zamanı yeni JWT icazələrinə tətbiq olunur. İstifadəçilərin öz rollarını dəyişmək imkanı yoxdur.</p></div>
      {roles.map(role=>{const value=drafts[role.key]??role;return <article key={role.key} className="border border-border-subtle dark:border-border-dark rounded p-md flex flex-col gap-md">
        <div className="flex flex-wrap gap-md items-end">
          <label className="flex-1 min-w-[220px] flex flex-col gap-xs"><span className="text-label-sm text-secondary-text">Rolun adı</span><input value={value.name} onChange={e=>setDrafts({...drafts,[role.key]:{...value,name:e.target.value}})} className="h-11 rounded border bg-surface-light dark:bg-navy px-md" /></label>
          <span className="font-mono text-sm text-secondary-text">{role.key}</span>
          <button type="button" disabled={isMockApi || save.isPending || !drafts[role.key]} onClick={()=>save.mutate(value)} className="h-11 rounded bg-primary text-on-primary px-lg disabled:opacity-40">Yadda saxla</button>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-sm">{permissionOptions.map(([key,label])=><label key={key} className="flex items-center gap-sm text-sm text-navy dark:text-on-navy"><input type="checkbox" checked={value.permissions.includes('*')||value.permissions.includes(key)} disabled={value.permissions.includes('*')} onChange={e=>setDrafts({...drafts,[role.key]:{...value,permissions:e.target.checked?[...value.permissions,key]:value.permissions.filter(p=>p!==key)}})} />{label}</label>)}</div>
      </article>})}
      <form onSubmit={e=>{e.preventDefault();create.mutate()}} className="grid grid-cols-1 md:grid-cols-[1fr_1fr_auto] gap-md border-t border-border-subtle pt-lg">
        <input required value={newRole.key} onChange={e=>setNewRole({...newRole,key:e.target.value})} placeholder="role_key (məs. library_manager)" className="h-11 rounded border bg-surface-light dark:bg-navy px-md" />
        <input required value={newRole.name} onChange={e=>setNewRole({...newRole,name:e.target.value})} placeholder="Rolun adı" className="h-11 rounded border bg-surface-light dark:bg-navy px-md" />
        <button type="submit" disabled={isMockApi||create.isPending} className="h-11 rounded bg-primary text-on-primary px-lg disabled:opacity-40">Rol əlavə et</button>
      </form>
      {(save.isError||create.isError)&&<p role="alert" className="text-sm text-primary">Rol dəyişdirilmədi. Açarın unikal olduğuna və serverin işlədiyinə baxın.</p>}
    </section>
  </>
}
