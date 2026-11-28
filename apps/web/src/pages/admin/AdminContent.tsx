import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { Helmet } from 'react-helmet-async'
import { ShieldCheck, Trash2, RotateCcw, Flag } from 'lucide-react'
import { apiGet, apiPost } from '@/lib/api'
import type { Pin } from '@/types'
import { formatNumber, formatRelativeTime } from '@/utils/format'
import toast from 'react-hot-toast'

type ContentFilter = 'flagged' | 'published' | 'removed'

const FILTERS: { id: ContentFilter; label: string }[] = [
  { id: 'flagged', label: 'Flagged' },
  { id: 'published', label: 'Published' },
  { id: 'removed', label: 'Removed' },
]

export default function AdminContent() {
  const qc = useQueryClient()
  const [filter, setFilter] = useState<ContentFilter>('flagged')

  const { data, isLoading } = useQuery({
    queryKey: ['admin-content', filter],
    queryFn: () => apiGet<{ items: Pin[]; total: number }>('/admin/content', { status: filter }),
  })

  const action = useMutation({
    mutationFn: ({ id, next }: { id: string; next: 'approve' | 'remove' }) =>
      apiPost(`/admin/content/${id}/${next}`),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['admin-content'] })
      toast.success('Content updated')
    },
    onError: () => toast.error('Could not update content'),
  })

  return (
    <>
      <Helmet><title>Content — Admin — Virens</title></Helmet>
      <div>
        <h1 className="font-display font-bold text-2xl text-virens-white mb-2">Content Moderation</h1>
        <p className="text-sm text-virens-white-muted mb-6">Review flagged pins and restore or remove published work</p>

        <div className="flex gap-1 p-1 glass rounded-2xl w-fit mb-6">
          {FILTERS.map((item) => (
            <button
              key={item.id}
              onClick={() => setFilter(item.id)}
              className={`px-4 py-2 rounded-xl text-sm font-medium transition-all
                ${filter === item.id ? 'bg-virens-green text-virens-black' : 'text-virens-white-muted hover:text-virens-white'}`}
            >
              {item.label}
            </button>
          ))}
        </div>

        {isLoading ? (
          <div className="flex flex-col gap-3">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="shimmer-loading rounded-2xl h-24" />
            ))}
          </div>
        ) : !data?.items.length ? (
          <div className="glass-card p-12 text-center text-virens-white-muted">
            <ShieldCheck size={32} className="mx-auto mb-3 text-virens-green opacity-60" />
            <p>Nothing in the {filter} queue</p>
          </div>
        ) : (
          <div className="flex flex-col gap-3">
            {data.items.map((pin) => (
              <div key={pin.id} className="glass-card p-4 flex items-center gap-4">
                <img
                  src={pin.thumbnailUrl}
                  alt={pin.title}
                  className="w-14 h-14 rounded-xl object-cover flex-shrink-0"
                />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-virens-white truncate">{pin.title}</p>
                  <div className="flex items-center gap-3 mt-1 text-xs text-virens-white-muted">
                    <span>@{pin.creator.username}</span>
                    <span>{formatNumber(pin.viewsCount)} views</span>
                    <span>{formatRelativeTime(pin.createdAt)}</span>
                  </div>
                  <div className="flex items-center gap-2 mt-2">
                    <span className={`badge text-xs capitalize ${pin.status === 'removed' ? 'bg-red-400/10 text-red-400 border-red-400/20' : pin.status === 'flagged' ? 'bg-virens-warning/10 text-virens-warning border-virens-warning/20' : 'badge-green'}`}>
                      {pin.status}
                    </span>
                    {pin.isSensitive && (
                      <span className="badge-gray text-xs flex items-center gap-1"><Flag size={9} />Sensitive</span>
                    )}
                  </div>
                </div>
                <div className="flex items-center gap-2 flex-shrink-0">
                  {pin.status !== 'published' && (
                    <button
                      onClick={() => action.mutate({ id: pin.id, next: 'approve' })}
                      className="flex items-center gap-1 px-3 py-1.5 rounded-xl bg-virens-green/10 border border-virens-green/20 text-virens-green text-xs font-medium hover:bg-virens-green/20 transition-colors"
                    >
                      {pin.status === 'removed' ? <RotateCcw size={12} /> : <ShieldCheck size={12} />} Approve
                    </button>
                  )}
                  {pin.status !== 'removed' && (
                    <button
                      onClick={() => action.mutate({ id: pin.id, next: 'remove' })}
                      className="flex items-center gap-1 px-3 py-1.5 rounded-xl bg-red-400/10 border border-red-400/20 text-red-400 text-xs font-medium hover:bg-red-400/20 transition-colors"
                    >
                      <Trash2 size={12} /> Remove
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </>
  )
}
