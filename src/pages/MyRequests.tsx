import { useCallback, useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useTranslation } from 'react-i18next'
import { useSearchParams } from 'react-router-dom'
import { useAuth } from '../auth/useAuth'
import AsyncState from '../components/AsyncState'
import RequestDetailsModal from '../components/RequestDetailsModal'
import StatusBadge from '../components/StatusBadge'
import { cancelReservation, listReservations } from '../api/reservations'
import { isMockApi, requestApi } from '../api/client'
import { invalidateReservationData, queryKeys } from '../api/queryKeys'
import type { ReservationStatus } from '../types/reservation'

type RequestFilter = 'all' | 'history' | ReservationStatus

const requestTabs: Array<{ value: RequestFilter; labelKey: string }> = [
  { value: 'all', labelKey: 'tabAll' },
  { value: 'Approved', labelKey: 'statusApproved' },
  { value: 'Pending', labelKey: 'statusPending' },
  { value: 'Rejected', labelKey: 'statusRejected' },
  { value: 'Cancelled', labelKey: 'statusCancelled' },
  { value: 'history', labelKey: 'navHistory' },
]

function getLocalDate(date: Date) {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

function RequestsView({
  initialFilter,
  initialRequestId,
}: {
  initialFilter: RequestFilter
  initialRequestId: string | null
}) {
  const { t } = useTranslation()
  const { user } = useAuth()
  const queryClient = useQueryClient()
  const [today] = useState(() => getLocalDate(new Date()))
  const requestsQuery = useQuery({ queryKey: queryKeys.reservations, queryFn: listReservations })
  const cancelMutation = useMutation({
    mutationFn: (id: string) => {
      if (!user) throw new Error('MyRequests requires an authenticated user')
      return cancelReservation(id, user.name)
    },
    onSuccess: () => invalidateReservationData(queryClient),
  })
  const [selectedFilter, setSelectedFilter] = useState<RequestFilter>(initialFilter)
  const [selectedRequestId, setSelectedRequestId] = useState(initialRequestId)
  const [changeRequestId,setChangeRequestId] = useState<string|null>(null)
  const [editRequestId,setEditRequestId] = useState<string|null>(null)
  const [editForm,setEditForm] = useState({eventName:'',purpose:'',date:'',startTime:'',endTime:'',attendeeCount:1,needsSound:false,needsMedia:false,notes:''})
  const [changeForm,setChangeForm] = useState({reason:'',proposedDate:'',proposedStart:'',proposedEnd:''})
  const [changeSubmitted,setChangeSubmitted] = useState(false)
  const [editSubmitted,setEditSubmitted] = useState(false)
  const editMutation = useMutation({mutationFn:()=>requestApi('/api/reservations/'+editRequestId,{method:'PATCH',body:JSON.stringify(editForm)}),onSuccess:()=>{setEditRequestId(null);void queryClient.invalidateQueries({queryKey:queryKeys.reservations});setEditSubmitted(true)}})
  const changeRequestMutation = useMutation({mutationFn:()=>requestApi('/api/reservations/'+changeRequestId+'/change-requests',{method:'POST',body:JSON.stringify({reason:changeForm.reason,proposedDate:changeForm.proposedDate||null,proposedStart:changeForm.proposedStart||null,proposedEnd:changeForm.proposedEnd||null})}),onSuccess:()=>{setChangeRequestId(null);setChangeForm({reason:'',proposedDate:'',proposedStart:'',proposedEnd:''});setChangeSubmitted(true)}})
  // The API already applies the caller's visibility scope (own, organizational unit, or global).
  // Keep the local-only mock data isolated to the signed-in applicant.
  const requests = isMockApi
    ? (requestsQuery.data ?? []).filter((request) => request.applicant === user?.name)
    : (requestsQuery.data ?? [])
  const filteredRequests = requests.filter((request) => {
    if (selectedFilter === 'all') return true
    if (selectedFilter === 'history') {
      return request.status === 'Cancelled' || request.status === 'Rejected' || request.date < today
    }
    return request.status === selectedFilter
  })
  const selectedRequest = requests.find((request) => request.id === selectedRequestId) ?? null
  const closeDetails = useCallback(() => setSelectedRequestId(null), [])
  if (!user) return null
  if (requestsQuery.isPending) return <AsyncState loading />
  if (requestsQuery.isError) return <AsyncState loading={false} error={requestsQuery.error} />

  return (
    <>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-md">
        <div>
          <h1 className="font-headline text-headline-md text-navy dark:text-on-navy">{t('myReqHeading')}</h1>
          <p className="font-body text-body-md text-secondary-text dark:text-navy-muted mt-xs">{t('myReqSubtitle')}</p>
        </div>
        {isMockApi && <span className="font-mono text-mono-sm text-secondary-text dark:text-navy-muted bg-surface dark:bg-navy-elevated border border-border-subtle dark:border-border-dark px-sm py-xs rounded-sm self-start">{t('sampleData')}</span>}
      </div>

      <div role="tablist" aria-label={t('statusLabel')} className="flex flex-wrap items-center gap-sm border-b border-border-subtle dark:border-border-dark pb-md">
        {requestTabs.map((tab) => {
          const active = selectedFilter === tab.value
          return (
            <button
              key={tab.value}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setSelectedFilter(tab.value)}
              className={`min-h-[44px] px-md rounded font-label text-label-lg ${
                active
                  ? 'bg-primary text-on-primary'
                  : 'bg-surface dark:bg-navy-elevated border border-border-subtle dark:border-border-dark text-navy dark:text-on-navy hover:border-primary hover:bg-hover-bg dark:hover:bg-navy-surface-soft transition-colors'
              }`}
            >
              {t(tab.labelKey)}
            </button>
          )
        })}
      </div>

      <section className="bg-surface dark:bg-navy-elevated border border-border-subtle dark:border-border-dark rounded overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[720px]">
            <thead>
              <tr className="border-b border-border-subtle dark:border-border-dark bg-surface-light dark:bg-navy">
                <th scope="col" className="py-md px-lg font-label text-label-sm uppercase text-secondary-text dark:text-navy-muted">
                  {t('colReqId')}
                </th>
                <th scope="col" className="py-md px-lg font-label text-label-sm uppercase text-secondary-text dark:text-navy-muted">
                  {t('colRoom')}
                </th>
                <th scope="col" className="py-md px-lg font-label text-label-sm uppercase text-secondary-text dark:text-navy-muted">
                  {t('colDate')}
                </th>
                <th scope="col" className="py-md px-lg font-label text-label-sm uppercase text-secondary-text dark:text-navy-muted">
                  {t('colTime')}
                </th>
                <th scope="col" className="py-md px-lg font-label text-label-sm uppercase text-secondary-text dark:text-navy-muted">
                  {t('colStatus')}
                </th>
                <th scope="col" className="py-md px-lg font-label text-label-sm uppercase text-secondary-text dark:text-navy-muted text-right">
                  {t('colAction')}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border-light dark:divide-border-dark">
              {filteredRequests.length ? (
                filteredRequests.map((request) => (
                  <tr
                    key={request.id}
                    className="hover:bg-hover-bg/40 dark:hover:bg-navy/50 transition-colors"
                  >
                    <td className="py-md px-lg font-mono text-mono-sm text-navy dark:text-on-navy tabular-nums whitespace-nowrap">
                      <button
                        type="button"
                        aria-label={`${t('viewAction')}: ${request.id}`}
                        onClick={() => setSelectedRequestId(request.id)}
                        className="font-mono text-mono-sm text-primary dark:text-accent-cyan hover:underline"
                      >
                        {request.id}
                      </button>
                    </td>
                    <td className="py-md px-lg font-label text-label-lg text-navy dark:text-on-navy">{request.room}</td>
                    <td className="py-md px-lg font-mono text-mono-sm text-navy dark:text-on-navy tabular-nums whitespace-nowrap">
                      {request.date}
                    </td>
                    <td className="py-md px-lg font-mono text-mono-sm text-navy dark:text-on-navy tabular-nums whitespace-nowrap">
                      {request.time}
                    </td>
                    <td className="py-md px-lg">
                      <StatusBadge status={request.status} />
                    </td>
                    <td className="py-md px-lg text-right">
                      {request.status === 'Pending' ? (
                        <button
                          type="button"
                          disabled={cancelMutation.isPending}
                          onClick={() => cancelMutation.mutate(request.id)}
                          className="font-label text-label-lg text-secondary-text dark:text-navy-muted hover:text-primary dark:hover:text-accent-cyan min-h-[44px] px-sm whitespace-nowrap"
                        >
                          {t('cancelAction')}
                        </button>
                      ) : (
                        <div className="inline-flex flex-wrap justify-end gap-xs">
                          <button type="button" onClick={() => setSelectedRequestId(request.id)} className="font-label text-label-lg text-primary dark:text-accent-cyan hover:underline min-h-[44px] px-sm whitespace-nowrap">{t(request.status === 'Rejected' ? 'viewReason' : 'viewAction')}</button>
                          {!isMockApi && request.status === 'Approved' && (() => { const start=request.time.split(' – ')[0]??'00:00'; const hours=(new Date(`${request.date}T${start}:00`).getTime()-Date.now())/3600000; return hours>=0&&hours<24 })() && <button type="button" onClick={()=>{setChangeRequestId(request.id);setChangeSubmitted(false)}} className="font-label text-label-sm text-secondary-text hover:text-primary min-h-[44px] px-sm whitespace-nowrap">Dəyişiklik istə</button>}
                          {!isMockApi && request.status === 'Approved' && (() => { const start=request.time.split(' – ')[0]??'00:00'; const hours=(new Date(`${request.date}T${start}:00`).getTime()-Date.now())/3600000; return hours>=24 })() && <button type="button" onClick={()=>{setEditRequestId(request.id);setEditSubmitted(false);setEditForm({eventName:request.eventName??request.purpose,purpose:request.purpose,date:request.date,startTime:request.time.split(' – ')[0]??'09:00',endTime:request.time.split(' – ')[1]??'10:00',attendeeCount:request.attendeeCount??1,needsSound:request.needsSound??false,needsMedia:request.needsMedia??false,notes:request.notes??''})}} className="font-label text-label-sm text-secondary-text hover:text-primary min-h-[44px] px-sm whitespace-nowrap">Redaktə et</button>}
                        </div>
                      )}
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={6} className="py-lg px-lg text-center text-body-sm text-secondary-text dark:text-navy-muted">
                    {t('noRequests')}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>
      {cancelMutation.isError && (
        <p role="alert" className="font-body text-body-sm text-primary dark:text-accent-cyan">
          {t('apiOperationError')}
        </p>
      )}
      {changeSubmitted&&<p role="status" className="rounded border border-primary/30 bg-blue-tint dark:bg-primary/15 p-md text-sm text-navy dark:text-on-navy">Dəyişiklik müraciəti göndərildi. Səlahiyyətli şəxs qərar verdikdə bildiriş alacaqsınız.</p>}{editSubmitted&&<p role="status" className="rounded border border-primary/30 bg-blue-tint dark:bg-primary/15 p-md text-sm text-navy dark:text-on-navy">Rezervasiya məlumatları yeniləndi.</p>}
      <RequestDetailsModal request={selectedRequest} onClose={closeDetails} />
      {editRequestId&&<div className="fixed inset-0 z-50 bg-navy/60 flex items-center justify-center p-lg"><form onSubmit={e=>{e.preventDefault();editMutation.mutate()}} className="w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded bg-surface dark:bg-navy-elevated border border-border-subtle dark:border-border-dark p-lg flex flex-col gap-md">
        <div className="flex items-center justify-between"><h2 className="font-title text-title-lg text-navy dark:text-on-navy">Rezervasiyanı redaktə et</h2><button type="button" onClick={()=>setEditRequestId(null)} className="min-h-10 px-sm">Bağla</button></div>
        <p className="text-sm text-secondary-text">Tədbirə 24 saatdan çox qaldıqda birbaşa dəyişiklik edilə bilər. Daha yaxın vaxt üçün təcili müraciət göndərin.</p>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-md">
          <label className="flex flex-col gap-xs text-sm">Tədbirin adı<input required value={editForm.eventName} onChange={e=>setEditForm({...editForm,eventName:e.target.value})} className="h-10 rounded border bg-surface-light dark:bg-navy px-sm"/></label>
          <label className="flex flex-col gap-xs text-sm">Məqsəd<input required value={editForm.purpose} onChange={e=>setEditForm({...editForm,purpose:e.target.value})} className="h-10 rounded border bg-surface-light dark:bg-navy px-sm"/></label>
          <label className="flex flex-col gap-xs text-sm">Tarix<input required type="date" value={editForm.date} onChange={e=>setEditForm({...editForm,date:e.target.value})} className="h-10 rounded border bg-surface-light dark:bg-navy px-sm"/></label>
          <label className="flex flex-col gap-xs text-sm">İştirakçı sayı<input required type="number" min="1" value={editForm.attendeeCount} onChange={e=>setEditForm({...editForm,attendeeCount:Number(e.target.value)})} className="h-10 rounded border bg-surface-light dark:bg-navy px-sm"/></label>
          <label className="flex flex-col gap-xs text-sm">Başlama<input required type="time" value={editForm.startTime} onChange={e=>setEditForm({...editForm,startTime:e.target.value})} className="h-10 rounded border bg-surface-light dark:bg-navy px-sm"/></label>
          <label className="flex flex-col gap-xs text-sm">Bitmə<input required type="time" value={editForm.endTime} onChange={e=>setEditForm({...editForm,endTime:e.target.value})} className="h-10 rounded border bg-surface-light dark:bg-navy px-sm"/></label>
        </div>
        <div className="flex flex-wrap gap-md"><label className="inline-flex items-center gap-xs text-sm"><input type="checkbox" checked={editForm.needsSound} onChange={e=>setEditForm({...editForm,needsSound:e.target.checked})}/>Səs sistemi</label><label className="inline-flex items-center gap-xs text-sm"><input type="checkbox" checked={editForm.needsMedia} onChange={e=>setEditForm({...editForm,needsMedia:e.target.checked})}/>Media dəstəyi</label></div>
        <label className="flex flex-col gap-xs text-sm">Qeydlər<textarea rows={3} value={editForm.notes} onChange={e=>setEditForm({...editForm,notes:e.target.value})} className="rounded border bg-surface-light dark:bg-navy p-md"/></label>
        {editMutation.isError&&<p role="alert" className="text-sm text-primary">Dəyişiklik saxlanılmadı. Vaxt, zal tutumu və 24 saat qaydasını yoxlayın.</p>}
        <button type="submit" disabled={editMutation.isPending} className="min-h-11 rounded bg-primary text-on-primary px-lg disabled:opacity-40">Dəyişiklikləri saxla</button>
      </form></div>}
      {changeRequestId&&<div className="fixed inset-0 z-50 bg-navy/60 flex items-center justify-center p-lg"><form onSubmit={e=>{e.preventDefault();changeRequestMutation.mutate()}} className="w-full max-w-lg rounded bg-surface dark:bg-navy-elevated border border-border-subtle dark:border-border-dark p-lg flex flex-col gap-md">
        <div className="flex items-center justify-between"><h2 className="font-title text-title-lg text-navy dark:text-on-navy">Təcili dəyişiklik müraciəti</h2><button type="button" onClick={()=>setChangeRequestId(null)} className="min-h-10 px-sm">Bağla</button></div>
        <p className="text-sm text-secondary-text">Tədbirin başlanmasına 24 saatdan az qaldığı üçün dəyişiklik səlahiyyətli şəxs tərəfindən təsdiqlənməlidir.</p>
        <label className="flex flex-col gap-xs"><span className="text-sm">Səbəb (məcburi)</span><textarea required minLength={5} value={changeForm.reason} onChange={e=>setChangeForm({...changeForm,reason:e.target.value})} rows={3} className="rounded border bg-surface-light dark:bg-navy p-md"/></label>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-sm"><label className="flex flex-col gap-xs text-sm">Yeni tarix<input type="date" value={changeForm.proposedDate} onChange={e=>setChangeForm({...changeForm,proposedDate:e.target.value})} className="h-10 rounded border bg-surface-light dark:bg-navy px-sm"/></label><label className="flex flex-col gap-xs text-sm">Başlama<input type="time" value={changeForm.proposedStart} onChange={e=>setChangeForm({...changeForm,proposedStart:e.target.value})} className="h-10 rounded border bg-surface-light dark:bg-navy px-sm"/></label><label className="flex flex-col gap-xs text-sm">Bitmə<input type="time" value={changeForm.proposedEnd} onChange={e=>setChangeForm({...changeForm,proposedEnd:e.target.value})} className="h-10 rounded border bg-surface-light dark:bg-navy px-sm"/></label></div>
        {changeRequestMutation.isError&&<p role="alert" className="text-sm text-primary">Müraciət göndərilmədi. 24 saat qaydasını və səbəbi yoxlayın.</p>}
        <button type="submit" disabled={changeRequestMutation.isPending||!changeForm.reason.trim()} className="min-h-11 rounded bg-primary text-on-primary px-lg disabled:opacity-40">Müraciəti göndər</button>
      </form></div>}

    </>
  )
}

export default function MyRequests() {
  const [searchParams] = useSearchParams()
  const tab = searchParams.get('tab')
  const initialFilter: RequestFilter = tab === 'history' ? 'history' : 'all'
  const initialRequestId = searchParams.get('id')

  return (
    <RequestsView
      key={`${tab ?? ''}:${initialRequestId ?? ''}`}
      initialFilter={initialFilter}
      initialRequestId={initialRequestId}
    />
  )
}
