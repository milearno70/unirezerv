import { useCallback, useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useTranslation } from 'react-i18next'
import { useSearchParams } from 'react-router-dom'
import { useAuth } from '../auth/useAuth'
import AsyncState from '../components/AsyncState'
import RequestDetailsModal from '../components/RequestDetailsModal'
import StatusBadge from '../components/StatusBadge'
import { cancelReservation, listReservations } from '../api/reservations'
import { isMockApi } from '../api/client'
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
  const requests = (requestsQuery.data ?? []).filter((request) => request.applicant === user?.name)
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
                        <button
                          type="button"
                          onClick={() => setSelectedRequestId(request.id)}
                          className="font-label text-label-lg text-primary dark:text-accent-cyan hover:underline min-h-[44px] px-sm whitespace-nowrap"
                        >
                          {t(request.status === 'Rejected' ? 'viewReason' : 'viewAction')}
                        </button>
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
      <RequestDetailsModal request={selectedRequest} onClose={closeDetails} />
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
