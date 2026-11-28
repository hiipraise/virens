import { useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { Helmet } from 'react-helmet-async'
import { Plus, Lock, Globe } from 'lucide-react'
import { apiGet } from '@/lib/api'
import type { Collection } from '@/types'
import { useAuthStore } from '@/store/authStore'
import { useCreateCollection } from '@/hooks/useCollections'
import { Modal } from '@/components/ui/Modal'
import { Input } from '@/components/ui/Input'
import { Toggle } from '@/components/ui/Toggle'
import { Button } from '@/components/ui/Button'

export default function CollectionsPage() {
  const { username } = useParams<{ username: string }>()
  const { user } = useAuthStore()
  const isOwner = user?.username === username

  const [showCreate, setShowCreate] = useState(false)
  const [name, setName] = useState('')
  const [isPrivate, setIsPrivate] = useState(false)
  const createCollection = useCreateCollection()

  const { data: collections, isLoading } = useQuery({
    queryKey: ['collections', username],
    queryFn: () => apiGet<Collection[]>(`/users/${username}/collections`),
    enabled: !!username,
  })

  const handleCreate = async () => {
    if (!name.trim()) return
    await createCollection.mutateAsync({ name: name.trim(), isPrivate })
    setName('')
    setIsPrivate(false)
    setShowCreate(false)
  }

  return (
    <>
      <Helmet><title>Collections — {username} — Virens</title></Helmet>
      <div className="px-4 lg:px-6 py-6 pb-24 lg:pb-6 max-w-5xl mx-auto">
        <div className="flex items-center justify-between mb-6">
          <h1 className="font-display font-bold text-xl text-virens-white">Collections</h1>
          {isOwner && (
            <button onClick={() => setShowCreate(true)} className="btn-primary text-sm flex items-center gap-2">
              <Plus size={15} /> New Collection
            </button>
          )}
        </div>

        {isLoading ? (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {Array.from({ length: 8 }).map((_, i) => (
              <div key={i} className="shimmer-loading rounded-2xl" style={{ height: 180 }} />
            ))}
          </div>
        ) : !collections?.length ? (
          <div className="glass-card p-12 text-center">
            <p className="font-display font-semibold text-virens-white">No collections yet</p>
            <p className="text-sm text-virens-white-muted mt-1">
              {isOwner ? 'Group the pins you love into a collection.' : 'This creator has not made a collection yet.'}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {collections.map((col) => (
              <Link
                key={col.id}
                to={`/${username}/collections/${col.id}`}
                className="glass-card overflow-hidden group"
              >
                <div className="h-28 bg-virens-gray overflow-hidden rounded-t-2xl">
                  {col.coverImageUrl && (
                    <img src={col.coverImageUrl} alt={col.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
                  )}
                </div>
                <div className="p-3">
                  <div className="flex items-center gap-1.5">
                    {col.isPrivate ? <Lock size={11} className="text-virens-white-muted" /> : <Globe size={11} className="text-virens-white-muted" />}
                    <p className="font-semibold text-sm text-virens-white truncate">{col.name}</p>
                  </div>
                  <p className="text-xs text-virens-white-muted mt-0.5">{col.pinsCount} pins</p>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>

      <Modal open={showCreate} onClose={() => setShowCreate(false)} title="New Collection">
        <div className="p-5 flex flex-col gap-4">
          <Input
            label="Name"
            value={name}
            maxLength={60}
            placeholder="e.g. Editorial sparks"
            onChange={(e) => setName(e.target.value)}
          />
          <Toggle
            label="Private"
            description="Only visible to you"
            checked={isPrivate}
            onChange={setIsPrivate}
          />
          <div className="flex gap-3 pt-1">
            <Button variant="secondary" fullWidth onClick={() => setShowCreate(false)}>Cancel</Button>
            <Button
              fullWidth
              onClick={handleCreate}
              loading={createCollection.isPending}
              disabled={!name.trim()}
            >
              Create
            </Button>
          </div>
        </div>
      </Modal>
    </>
  )
}
