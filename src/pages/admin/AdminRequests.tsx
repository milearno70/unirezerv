import { useRef, useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useTranslation } from 'react-i18next'
import { useSearchParams } from 'react-router-dom'
import { useAuth } from '../../auth/useAuth'
import AsyncState from '../../components/AsyncState'
import StatusBadge from '../../components/StatusBadge'
import { approveReservation, listReservations, rejectReservation } from '../../api/reservations'
import { invalidateReservationData, queryKeys } from '../../api/queryKeys'
import { isMockApi, requestApi } from '../../api/client'
import { useModalFocusTrap } from '../../hooks/useModalFocusTrap'
import type { Reservation } from '../../types/reservation'
import { findConflicts } from '../../utils/conflicts'

type ChangeRequestRow = {id:string;bookingId:string;requester:string;reason:string;status:string;originalEventName:string;originalDate:string;originalStart:string;originalEnd:string;proposedDate:string|null;proposedStart:string|null;proposedEnd:string|null;hall:string;eventDate:string;createdAt:string;decisionNote:string|null}

type PriorityItem = { code:string; label:string; rank:number }
const defaultPriorities:PriorityItem[]=[{code:'P1',label:'P1',rank:1},{code:'P2',label:'P2',rank:2},{code:'P3',label:'P3',rank:3},{code:'P4',label:'P4',rank:4},{code:'P5',label:'P5',rank:5}]

function AdminRequestsView({
  initialStatus,
  initialRequestId,
}: {
  initialStatus: string
  initialRequestId: string | null
}) {
  const { t } = useTranslation()
  const { user } = useAuth()
  const queryClient = useQueryClient()
  const requestsQuery = useQuery({ queryKey: queryKeys.reservations, queryFn: listReservations })
  const prioritiesQuery = useQuery({queryKey:['admin-priorities'],queryFn:()=>isMockApi?Promise.resolve(defaultPriorities):requestApi<PriorityItem[]>('/api/priorities')})
  const changeRequestsQuery = useQuery({queryKey:['change-requests'],queryFn:()=>isMockApi?Promise.resolve([] as ChangeRequestRow[]):requestApi<ChangeRequestRow[]>('/api/change-requests')})
  const changeDecisionMutation = useMutation({mutationFn:({id,approve}:{id:string;approve:boolean})=>requestApi('/api/change-requests/'+id+'/decision',{method:'POST',body:JSON.stringify({approve,reason:approve?'Təsdiq edildi':'Rədd edildi'})}),onSuccess:async()=>{await queryClient.invalidateQueries({queryKey:['change-requests']});await invalidateReservationData(queryClient)}})
  const [search, setSearch] = useState('')
  const [priority, setPriority] = useState('')
  const [status, setStatus] = useState(initialStatus)
  const [room, setRoom] = useState('')
  const [date, setDate] = useState('')
  const [selectedRequestId, setSelectedRequestId] = useState(initialRequestId)
  const [conflictRequestId, setConflictRequestId] = useState<string | null>(null)
  const [conflictingRequests, setConflictingRequests] = useState<Reservation[]>([])
  const detailsDialogRef = useRef<HTMLDivElement>(null)
  const conflictDialogRef = useRef<HTMLDivElement>(null)
  const requestList = requestsQuery.data ?? []
  const priorityOptions = prioritiesQuery.data ?? defaultPriorities
  const priorityRank = new Map(priorityOptions.map(item=>[item.code,item.rank]))
  const selectedRequest = requestList.find((request) => request.id === selectedRequestId) ?? null
  const conflictRequest = requestList.find((request) => request.id === conflictRequestId) ?? null
  const roomOptions = Array.from(new Set(requestList.map((request) => request.room))).sort((a, b) =>
    a.localeCompare(b),
  )

  const filteredRequests = requestList
    .filter((request) => {
      const query = search.trim().toLocaleLowerCase()
      const searchText = `${request.id} ${request.applicant} ${request.room}`.toLocaleLowerCase()
      return (
        (!query || searchText.includes(query)) &&
        (!priority || request.priority === priority) &&
        (!status || request.status === status) &&
        (!room || request.room === room) &&
        (!date || request.date === date)
      )
    })
    .sort(
      (a, b) =>
        (priorityRank.get(a.priority) ?? 999) - (priorityRank.get(b.priority) ?? 999) ||
        a.date.localeCompare(b.date) ||
        a.time.localeCompare(b.time),
    )

  const closeDetails = () => setSelectedRequestId(null)
  const closeConflictConfirmation = () => {
    setConflictRequestId(null)
    setConflictingRequests([])
  }

  const decisionMutation = useMutation({
    mutationFn: ({ id, decision }: { id: string; decision: 'Approved' | 'Rejected' }) => {
      if (!user) throw new Error('AdminRequests requires an authenticated user')
      return decision === 'Approved'
        ? approveReservation(id, user.name)
        : rejectReservation(id, user.name)
    },
    onSuccess: async () => {
      await invalidateReservationData(queryClient)
      closeDetails()
      closeConflictConfirmation()
    },
  })

  const commitDecision = (id: string, decision: 'Approved' | 'Rejected') => {
    decisionMutation.mutate({ id, decision })
  }

  const requestApproval = (id: string) => {
    const target = requestList.find((request) => request.id === id)
    if (!target || target.status !== 'Pending') return

    const [start = '', end = ''] = target.time.split(' – ')
    const conflicts = findConflicts(
      target.room,
      target.date,
      start,
      end,
      requestList.filter((request) => request.id !== id),
    )
    if (conflicts.length) {
      setConflictRequestId(id)
      setConflictingRequests(conflicts)
      return
    }

    commitDecision(id, 'Approved')
  }

  const requestRejection = (id: string) => commitDecision(id, 'Rejected')
  useModalFocusTrap(detailsDialogRef, closeDetails, Boolean(selectedRequest) && !conflictRequest)
  useModalFocusTrap(conflictDialogRef, closeConflictConfirmation, Boolean(conflictRequest))
  if (requestsQuery.isPending || prioritiesQuery.isPending || changeRequestsQuery.isPending) return <AsyncState loading />
  if (requestsQuery.isError || prioritiesQuery.isError || changeRequestsQuery.isError) return <AsyncState loading={false} error={requestsQuery.error ?? prioritiesQuery.error ?? changeRequestsQuery.error} />

  return (
    <>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-md">
        <div>
          <h1 className="font-headline text-headline-md text-navy dark:text-on-navy">{t('mgmtHeading')}</h1>
          <p className="font-body text-body-md text-secondary-text dark:text-navy-muted mt-xs">{t('mgmtSubtitle')}</p>
        </div>
        {isMockApi && <span className="font-mono text-mono-sm text-secondary-text dark:text-navy-muted bg-surface dark:bg-navy-elevated border border-border-subtle dark:border-border-dark px-sm py-xs rounded-sm self-start">{t('sampleData')}</span>}
      </div>

      <aside className="p-md rounded bg-blue-tint dark:bg-primary/20 border border-border-subtle dark:border-border-dark font-body text-body-sm text-navy dark:text-on-navy">
        {t('priorityInfo')}
      </aside>

      <section className="bg-surface dark:bg-navy-elevated border border-border-subtle dark:border-border-dark rounded p-lg grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-md">
        <label className="flex flex-col gap-xs">
          <span className="font-label text-label-sm uppercase text-secondary-text dark:text-navy-muted">
            {t('searchLabel')}
          </span>
          <input
            type="search"
            aria-label={t('searchLabel')}
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder={t('searchPlaceholderMgmt')}
            className="h-12 w-full px-md rounded border border-border-subtle dark:border-border-dark bg-surface-light dark:bg-navy text-body-sm text-navy dark:text-on-navy focus:border-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
          />
        </label>
        <label className="flex flex-col gap-xs">
          <span className="font-label text-label-sm uppercase text-secondary-text dark:text-navy-muted">
            {t('priorityLabel')}
          </span>
          <select
            value={priority}
            onChange={(event) => setPriority(event.target.value)}
            className="h-12 w-full px-md rounded border border-border-subtle dark:border-border-dark bg-surface-light dark:bg-navy text-body-sm text-navy dark:text-on-navy focus:border-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
          >
            <option value="">{t('allPriorities')}</option>
            {priorityOptions.map((item) => <option key={item.code} value={item.code}>{item.code} · {item.label}</option>)}
          </select>
        </label>
        <label className="flex flex-col gap-xs">
          <span className="font-label text-label-sm uppercase text-secondary-text dark:text-navy-muted">
            {t('statusLabel')}
          </span>
          <select
            value={status}
            onChange={(event) => setStatus(event.target.value)}
            className="h-12 w-full px-md rounded border border-border-subtle dark:border-border-dark bg-surface-light dark:bg-navy text-body-sm text-navy dark:text-on-navy focus:border-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
          >
            <option value="">{t('allStatuses')}</option>
            {(['Pending', 'Approved', 'Rejected', 'Cancelled'] as const).map((value) => (
              <option key={value} value={value}>
                {t(`status${value}`)}
              </option>
            ))}
          </select>
        </label>
        <label className="flex flex-col gap-xs">
          <span className="font-label text-label-sm uppercase text-secondary-text dark:text-navy-muted">
            {t('roomLabel')}
          </span>
          <select
            value={room}
            onChange={(event) => setRoom(event.target.value)}
            className="h-12 w-full px-md rounded border border-border-subtle dark:border-border-dark bg-surface-light dark:bg-navy text-body-sm text-navy dark:text-on-navy focus:border-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
          >
            <option value="">{t('allRooms')}</option>
            {roomOptions.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
        </label>
        <label className="flex flex-col gap-xs">
          <span className="font-label text-label-sm uppercase text-secondary-text dark:text-navy-muted">
            {t('dateLabel')}
          </span>
          <input
            type="date"
            value={date}
            onChange={(event) => setDate(event.target.value)}
            className="h-12 w-full px-md rounded border border-border-subtle dark:border-border-dark bg-surface-light dark:bg-navy text-body-sm text-navy dark:text-on-navy font-mono tabular-nums focus:border-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
          />
        </label>
      </section>

      {decisionMutation.isPending && (
        <p role="status" className="font-body text-body-sm text-secondary-text dark:text-navy-muted">
          {t('loading')}
        </p>
      )}
      {decisionMutation.isError && (
        <p role="alert" className="font-body text-body-sm text-primary dark:text-accent-cyan">
          {t('apiOperationError')}
        </p>
      )}

      <section className="bg-surface dark:bg-navy-elevated border border-border-subtle dark:border-border-dark rounded overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[960px]">
            <thead>
              <tr className="border-b border-border-subtle dark:border-border-dark bg-surface-light dark:bg-navy">
                <th scope="col" className="py-md px-md font-label text-label-sm uppercase text-secondary-text dark:text-navy-muted">
                  {t('colReqId')}
                </th>
                <th scope="col" className="py-md px-md font-label text-label-sm uppercase text-secondary-text dark:text-navy-muted">
                  {t('colApplicant')}
                </th>
                <th scope="col" className="py-md px-md font-label text-label-sm uppercase text-secondary-text dark:text-navy-muted">
                  {t('colDept')}
                </th>
                <th scope="col" className="py-md px-md font-label text-label-sm uppercase text-secondary-text dark:text-navy-muted">
                  {t('colResource')}
                </th>
                <th scope="col" className="py-md px-md font-label text-label-sm uppercase text-secondary-text dark:text-navy-muted">
                  {t('colDateTime')}
                </th>
                <th scope="col" className="py-md px-md font-label text-label-sm uppercase text-secondary-text dark:text-navy-muted">
                  {t('colPriority')}
                </th>
                <th scope="col" className="py-md px-md font-label text-label-sm uppercase text-secondary-text dark:text-navy-muted">
                  {t('colStatus')}
                </th>
                <th scope="col" className="py-md px-md font-label text-label-sm uppercase text-secondary-text dark:text-navy-muted text-right">
                  {t('colAction')}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border-light dark:divide-border-dark">
              {filteredRequests.length ? (
                filteredRequests.map((request) => (
                  <tr key={request.id} className="hover:bg-hover-bg/40 dark:hover:bg-navy/50 transition-colors">
                    <td className="py-md px-sm font-mono text-mono-sm text-navy dark:text-on-navy tabular-nums whitespace-nowrap">
                      {request.id}
                    </td>
                    <td className="py-md px-sm font-label text-label-lg text-navy dark:text-on-navy">
                      {request.applicant}
                    </td>
                    <td className="py-md px-sm text-body-sm text-secondary-text dark:text-navy-muted">
                      {request.department}
                    </td>
                    <td className="py-md px-sm text-body-sm text-navy dark:text-on-navy">{request.room}</td>
                    <td className="py-md px-sm font-mono text-mono-sm text-navy dark:text-on-navy tabular-nums whitespace-nowrap">
                      <div>{request.date}</div>
                      <div className="text-secondary-text dark:text-navy-muted">{request.time}</div>
                    </td>
                    <td className="py-md px-sm">
                      <span className="font-mono text-mono-sm bg-blue-tint dark:bg-primary/25 text-primary dark:text-accent-cyan px-sm py-xs rounded-sm whitespace-nowrap">
                        {request.priority}
                      </span>
                    </td>
                    <td className="py-md px-sm">
                      <StatusBadge status={request.status} />
                    </td>
                    <td className="py-md px-sm text-right">
                      {request.status === 'Pending' ? (
                        <div className="inline-flex items-center gap-xs">
                          <button
                            type="button"
                            disabled={decisionMutation.isPending}
                            onClick={() => requestApproval(request.id)}
                            className="min-h-[44px] px-sm rounded bg-primary text-on-primary hover:bg-primary-hover font-label text-label-sm transition-colors whitespace-nowrap"
                          >
                            {t('approveBtn')}
                          </button>
                          <button
                            type="button"
                            disabled={decisionMutation.isPending}
                            onClick={() => requestRejection(request.id)}
                            className="min-h-[44px] px-sm shrink-0 whitespace-nowrap rounded border border-border-subtle dark:border-border-dark text-navy dark:text-on-navy hover:border-primary hover:bg-hover-bg dark:hover:bg-navy font-label text-label-sm transition-colors"
                          >
                            {t('rejectBtn')}
                          </button>
                          <button
                            type="button"
                            onClick={() => setSelectedRequestId(request.id)}
                            className="font-label text-label-sm text-primary dark:text-accent-cyan hover:underline min-h-[44px] px-xs whitespace-nowrap"
                          >
                            {t('viewBtn')}
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setSelectedRequestId(request.id)}
                          className="font-label text-label-lg text-primary dark:text-accent-cyan hover:underline min-h-[44px] px-sm whitespace-nowrap"
                        >
                          {t('viewBtn')}
                        </button>
                      )}
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={8} className="py-lg px-md text-center text-body-sm text-secondary-text dark:text-navy-muted">
                    {t('noMatchingRequests')}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      <section className="bg-surface dark:bg-navy-elevated border border-border-subtle dark:border-border-dark rounded overflow-hidden">
        <div className="p-lg border-b border-border-subtle dark:border-border-dark"><h2 className="font-title text-title-lg text-navy dark:text-on-navy">24 saatlıq dəyişiklik müraciətləri</h2><p className="mt-xs text-sm text-secondary-text">Əvvəlki və təklif olunan məlumatlar, müraciət səbəbi və qərar tarixçəsi.</p></div>
        <div className="divide-y divide-border-subtle dark:divide-border-dark">{(changeRequestsQuery.data??[]).map(item=><article key={item.id} className="p-lg flex flex-col gap-sm">
          <div className="flex flex-wrap justify-between gap-sm"><h3 className="font-label text-label-lg text-navy dark:text-on-navy">{item.originalEventName} · {item.hall}</h3><span className="text-xs text-secondary-text">{item.status} · {new Date(item.createdAt).toLocaleString()}</span></div>
          <p className="text-sm text-secondary-text">Müraciət edən: {item.requester}</p>
          <p className="text-sm text-navy dark:text-on-navy">Səbəb: {item.reason}</p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-md text-sm"><div className="rounded bg-surface-light dark:bg-navy p-md"><p className="font-semibold">Əvvəlki</p><p>{item.originalDate} · {item.originalStart}–{item.originalEnd}</p></div><div className="rounded bg-surface-light dark:bg-navy p-md"><p className="font-semibold">Təklif edilən</p><p>{item.proposedDate??item.originalDate} · {item.proposedStart??item.originalStart}–{item.proposedEnd??item.originalEnd}</p></div></div>
          {item.status==='Pending'?<div className="flex flex-wrap gap-sm"><button type="button" disabled={changeDecisionMutation.isPending} onClick={()=>changeDecisionMutation.mutate({id:item.id,approve:true})} className="h-10 rounded bg-primary text-on-primary px-md">Təsdiq et</button><button type="button" disabled={changeDecisionMutation.isPending} onClick={()=>changeDecisionMutation.mutate({id:item.id,approve:false})} className="h-10 rounded border border-border-subtle dark:border-border-dark px-md text-navy dark:text-on-navy">Rədd et</button></div>:item.decisionNote&&<p className="text-sm text-secondary-text">Qərar qeydi: {item.decisionNote}</p>}
        </article>)}</div>
        {(changeRequestsQuery.data??[]).length===0&&<p className="p-lg text-sm text-secondary-text">Dəyişiklik müraciəti yoxdur.</p>}
        {changeDecisionMutation.isError&&<p role="alert" className="p-lg text-sm text-primary">Dəyişiklik qərarı saxlanılmadı. Rezervasiya konflikti ola bilər.</p>}
      </section>

      {selectedRequest && (
        <div
          className="fixed inset-0 z-50 bg-navy/60 flex items-center justify-center p-lg"
          role="presentation"
          onClick={(event) => {
            if (event.target === event.currentTarget) closeDetails()
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="admin-modal-title"
            aria-describedby="admin-modal-description"
            tabIndex={-1}
            ref={detailsDialogRef}
            className="bg-surface dark:bg-navy-elevated border border-border-subtle dark:border-border-dark rounded w-full max-w-md p-lg flex flex-col gap-md"
          >
            <div className="flex items-center justify-between border-b border-border-subtle dark:border-border-dark pb-sm">
              <h2 id="admin-modal-title" className="font-title text-title-md text-navy dark:text-on-navy">
                {selectedRequest.room} ({selectedRequest.id})
              </h2>
              <button
                type="button"
                aria-label={t('closeBtn')}
                onClick={closeDetails}
                className="min-w-[44px] min-h-[44px] inline-flex items-center justify-center rounded text-secondary-text dark:text-navy-muted"
              >
                <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                  close
                </span>
              </button>
            </div>
            <div id="admin-modal-description" className="flex flex-col gap-sm text-body-sm text-navy dark:text-on-navy">
              <p>
                <strong>{t('applicantLbl')}:</strong> {selectedRequest.applicant} ({selectedRequest.department})
              </p>
              <p>
                <strong>{t('dateTimeLbl')}:</strong> {selectedRequest.date} · {selectedRequest.time}
              </p>
              <p>
                <strong>{t('priorityLbl')}:</strong> {selectedRequest.priority}
              </p>
              <div className="flex items-center gap-xs">
                <strong>{t('statusLbl')}:</strong>
                <StatusBadge status={selectedRequest.status} />
              </div>
              <p>
                <strong>{t('purposeLbl')}:</strong> {selectedRequest.purpose || '—'}
              </p>
              <p>
                <strong>{t('notesLbl')}:</strong> {selectedRequest.notes || '—'}
              </p>
            </div>
            <div className="pt-sm border-t border-border-light dark:border-border-dark flex items-center justify-end gap-sm">
              {selectedRequest.status === 'Pending' ? (
                <>
                  <button
                    type="button"
                    disabled={decisionMutation.isPending}
                    onClick={() => requestApproval(selectedRequest.id)}
                    className="min-h-[44px] px-md rounded bg-primary text-on-primary font-label text-label-lg"
                  >
                    {t('approveBtn')}
                  </button>
                  <button
                    type="button"
                    disabled={decisionMutation.isPending}
                    onClick={() => requestRejection(selectedRequest.id)}
                    className="min-h-[44px] px-md rounded border border-border-subtle dark:border-border-dark text-navy dark:text-on-navy font-label text-label-lg"
                  >
                    {t('rejectBtn')}
                  </button>
                </>
              ) : (
                <button
                  type="button"
                  onClick={closeDetails}
                  className="min-h-[44px] px-md rounded bg-primary text-on-primary font-label text-label-lg"
                >
                  {t('closeBtn')}
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {conflictRequest && (
        <div
          className="fixed inset-0 z-[60] bg-navy/60 flex items-center justify-center p-lg"
          role="presentation"
          onClick={(event) => {
            if (event.target === event.currentTarget) closeConflictConfirmation()
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="conflict-confirm-title"
            aria-describedby="conflict-confirm-description"
            tabIndex={-1}
            ref={conflictDialogRef}
            className="bg-surface dark:bg-navy-elevated border border-primary rounded w-full max-w-lg p-lg flex flex-col gap-md"
          >
            <h2 id="conflict-confirm-title" className="font-title text-title-md text-primary dark:text-accent-cyan">
              {t('conflictTitle')}
            </h2>
            <p id="conflict-confirm-description" className="font-body text-body-sm text-navy dark:text-on-navy">
              {t('confirmConflictApproval')}
            </p>
            <ul className="flex flex-col gap-sm">
              {conflictingRequests.map((conflict) => (
                <li
                  key={conflict.id}
                  className="p-sm rounded bg-blue-tint dark:bg-primary/20 border border-border-subtle dark:border-border-dark flex flex-col gap-xs text-body-sm text-navy dark:text-on-navy"
                >
                  <span className="font-label text-label-lg">{conflict.id} · {conflict.room}</span>
                  <span>{t('colApplicant')}: {conflict.applicant}</span>
                  <span className="font-mono text-mono-sm tabular-nums">
                    {conflict.date} · {conflict.time}
                  </span>
                </li>
              ))}
            </ul>
            <div className="flex justify-end gap-sm">
              <button
                type="button"
                onClick={closeConflictConfirmation}
                className="min-h-[44px] px-md rounded border border-border-subtle dark:border-border-dark text-navy dark:text-on-navy font-label text-label-lg"
              >
                {t('cancelBtn')}
              </button>
              <button
                type="button"
                disabled={decisionMutation.isPending}
                onClick={() => commitDecision(conflictRequest.id, 'Approved')}
                className="min-h-[44px] px-md rounded bg-primary text-on-primary font-label text-label-lg"
              >
                {t('confirmApproveBtn')}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  )
}

export default function AdminRequests() {
  const [searchParams] = useSearchParams()
  const requestedStatus = searchParams.get('status') ?? ''
  const initialStatus = ['Pending', 'Approved'].includes(requestedStatus) ? requestedStatus : ''
  const initialRequestId = searchParams.get('id')

  return (
    <AdminRequestsView
      key={`${requestedStatus}:${initialRequestId ?? ''}`}
      initialStatus={initialStatus}
      initialRequestId={initialRequestId}
    />
  )
}
