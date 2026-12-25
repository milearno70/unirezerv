import { useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useTranslation } from 'react-i18next'
import AdminPageHeader from '../../components/admin/AdminPageHeader'
import { isMockApi, requestApi } from '../../api/client'

type Role = { key: string; name: string; permissions: string[] }
const permissionOptions = [
  ['calendar.read.all','Bütün universitet təqvimini görmək'], ['calendar.read.unit','Öz struktur vahidinin təqvimini görmək'],
  ['reports.read','Ümumi hesabatları görmək'], ['reports.read.unit','Öz struktur vahidinin hesabatını görmək'],
  ['reservations.approve','Rezervasiyaları təsdiq/rədd etmək'], ['tasks.read.all','Bütün tapşırıqları görmək'],
  ['tasks.read.assigned','Təyin edilmiş tapşırıqları görmək'], ['tasks.manage','Tapşırıq yaratmaq və təyin etmək'],
  ['tasks.update.assigned','Təyin edilmiş tapşırığın statusunu dəyişmək'],
]
const priorities = [
  ['P1','Rektorluq'], ['P2','Prorektorluqlar'], ['P3','Fakültə dekanlıqları'],
  ['P4','Kafedralar, şöbələr və başqa bölmələr'], ['P5','Tələbə təşkilatları və klublar'],
]
export default function AdminPriority() {
  const { t } = useTranslation()
  const client = useQueryClient()
  const [drafts,setDrafts] = useState<Record<string,Role>>({})
  const [newRole,setNewRole] = useState({key:'',name:''})
  const rolesQuery = useQuery({queryKey:['admin-roles'],queryFn:()=>requestApi<Role[]>('/api/admin/roles')})
  const save = useMutation({mutationFn:(role:Role)=>requestApi<Role>(`/api/admin/roles/${encodeURIComponent(role.key)}`,{method:'PUT',body:JSON.stringify({name:role.name,permissions:role.permissions})}),onSuccess:()=>{setDrafts({});void client.invalidateQueries({queryKey:['admin-roles']})}})
  const create = useMutation({mutationFn:()=>requestApi<Role>('/api/admin/roles',{method:'POST',body:JSON.stringify({key:newRole.key,name:newRole.name,permissions:[]})}),onSuccess:()=>{setNewRole({key:'',name:''});void client.invalidateQueries({queryKey:['admin-roles']})}})
  const { t: translate } = useTranslation()
  if (rolesQuery.isPending) return <p className="p-lg">Yüklənir…</p>
  if (rolesQuery.isError) return <p role="alert" className="p-lg text-primary">Rol icazələri yüklənmədi. Bu səhifə üçün sistem administratoru hesabı ilə daxil olun.</p>
  const roles = rolesQuery.data ?? []
  return <>
    <AdminPageHeader titleKey="priorityPageHeading" subtitleKey="priorityPageSubtitle" />
    <section className="bg-surface dark:bg-navy-elevated border border-border-subtle dark:border-border-dark rounded p-lg flex flex-col gap-md">
      <h2 className="font-title text-title-lg text-navy dark:text-on-navy">P1–P5 prioritet iyerarxiyası</h2>
      <ol className="flex flex-col gap-sm">{priorities.map(([code,name],i)=><li key={code} className="flex items-center gap-md rounded border border-border-subtle dark:border-border-dark p-md"><span className="font-mono rounded bg-primary text-on-primary px-sm py-xs">{code}</span><span className="text-body-md text-navy dark:text-on-navy">{name}</span><span className="ml-auto text-sm text-secondary-text">{i===0?'Ən yüksək':i===4?'Ən aşağı':' '}</span></li>)}</ol>
      <p className="text-sm text-secondary-text">Prioritet sırası PDF-dəki ilkin qaydadır. Təsdiq səlahiyyəti ayrıca rol icazəsi ilə idarə olunur; prioritet öz-özünə təsdiq hüququ vermir.</p>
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
