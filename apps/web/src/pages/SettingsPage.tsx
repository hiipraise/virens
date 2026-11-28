import { useState } from 'react'
import { Helmet } from 'react-helmet-async'
import { Link, useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { User, Lock, Bell, Shield, CreditCard, Building2, Link2, Check, AlertCircle } from 'lucide-react'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useAuthStore } from '@/store/authStore'
import { useFeedStore } from '@/store/feedStore'
import { Toggle } from '@/components/ui/Toggle'
import { Input, Textarea } from '@/components/ui/Input'
import { Button } from '@/components/ui/Button'
import { Modal } from '@/components/ui/Modal'
import { SUBSCRIPTION_TIERS } from '@/types'
import { apiDelete, apiPatch, apiPost } from '@/lib/api'
import toast from 'react-hot-toast'

type Tab = 'profile' | 'privacy' | 'notifications' | 'security' | 'payouts' | 'subscription'

const TABS: { id: Tab; icon: React.ElementType; label: string }[] = [
  { id: 'profile', icon: User, label: 'Profile' },
  { id: 'privacy', icon: Lock, label: 'Privacy' },
  { id: 'notifications', icon: Bell, label: 'Notifications' },
  { id: 'security', icon: Shield, label: 'Security' },
  { id: 'payouts', icon: Building2, label: 'Payouts' },
  { id: 'subscription', icon: CreditCard, label: 'Subscription' },
]

const NOTIFICATION_PREFS_KEY = 'virens.notificationPrefs'
const NOTIFICATION_ITEMS = [
  'Likes on your pins',
  'New followers',
  'Comments',
  'Reposts',
  'Sales',
  'Payout updates',
]

function loadNotificationPrefs(): Record<string, boolean> {
  const defaults = Object.fromEntries(NOTIFICATION_ITEMS.map((item) => [item, true]))
  try {
    const saved = window.localStorage.getItem(NOTIFICATION_PREFS_KEY)
    if (saved) return { ...defaults, ...(JSON.parse(saved) as Record<string, boolean>) }
  } catch {
    // Ignore malformed preferences and fall back to defaults.
  }
  return defaults
}

export default function SettingsPage() {
  const { user, refreshUser, logout } = useAuthStore()
  const { showSensitiveContent, toggleSensitiveContent, showAIContent, toggleAIContent } = useFeedStore()
  const qc = useQueryClient()
  const navigate = useNavigate()

  const [tab, setTab] = useState<Tab>('profile')
  const [profile, setProfile] = useState({
    displayName: user?.displayName || '',
    bio: user?.bio || '',
    websiteUrl: user?.websiteUrl || '',
  })
  const [bankCode, setBankCode] = useState(user?.payoutBankCode || '')
  const [accountNumber, setAccountNumber] = useState(user?.payoutAccountNumber || '')
  const [accountName, setAccountName] = useState(user?.payoutAccountName || '')
  const [password, setPassword] = useState({ current: '', next: '', confirm: '' })
  const [notificationPrefs, setNotificationPrefs] = useState(loadNotificationPrefs)
  const [confirmDelete, setConfirmDelete] = useState(false)

  const profileMutation = useMutation({
    mutationFn: () => apiPatch('/users/me', profile),
    onSuccess: async () => {
      await refreshUser()
      qc.invalidateQueries({ queryKey: ['profile'] })
      toast.success('Profile updated')
    },
    onError: () => toast.error('Could not save profile'),
  })

  const privacyMutation = useMutation({
    mutationFn: (isPrivate: boolean) => apiPatch('/users/me', { isPrivate }),
    onSuccess: async () => {
      await refreshUser()
      toast.success('Privacy setting updated')
    },
    onError: () => toast.error('Could not update privacy'),
  })

  const payoutMutation = useMutation({
    mutationFn: () => apiPost('/payments/bank-details', { bankCode, accountNumber, accountName }),
    onSuccess: async () => {
      await refreshUser()
      toast.success('Bank details saved')
    },
    onError: () => toast.error('Could not save bank details'),
  })

  const passwordMutation = useMutation({
    mutationFn: () => apiPost('/users/me/password', {
      currentPassword: password.current,
      newPassword: password.next,
    }),
    onSuccess: () => {
      setPassword({ current: '', next: '', confirm: '' })
      toast.success('Password updated')
    },
    onError: (error: Error) => toast.error(error.message || 'Could not update password'),
  })

  const cancelSubscription = useMutation({
    mutationFn: () => apiPatch('/users/me', { subscriptionTier: 'none' }),
    onSuccess: async () => {
      await refreshUser()
      toast.success('Subscription cancelled')
    },
    onError: () => toast.error('Could not cancel subscription'),
  })

  const deleteAccount = useMutation({
    mutationFn: () => apiDelete('/users/me'),
    onSuccess: async () => {
      logout()
      toast.success('Account deleted')
      navigate('/')
    },
    onError: () => toast.error('Could not delete account'),
  })

  const passwordError =
    password.next && password.next.length < 8
      ? 'Use at least 8 characters'
      : password.confirm && password.next !== password.confirm
        ? 'Passwords do not match'
        : ''
  const canSubmitPassword =
    !!password.current && password.next.length >= 8 && password.next === password.confirm

  const toggleNotification = (label: string) => {
    setNotificationPrefs((previous) => {
      const next = { ...previous, [label]: !previous[label] }
      window.localStorage.setItem(NOTIFICATION_PREFS_KEY, JSON.stringify(next))
      return next
    })
  }

  if (!user) return null

  return (
    <>
      <Helmet><title>Settings — Virens</title></Helmet>
      <div className="max-w-4xl mx-auto px-4 lg:px-6 py-8 pb-24 lg:pb-8">
        <h1 className="font-display font-bold text-2xl text-virens-white mb-8">Settings</h1>
        <div className="grid lg:grid-cols-[220px_1fr] gap-6">
          <nav className="flex flex-col gap-1">
            {TABS.map(({ id, icon: Icon, label }) => (
              <button key={id} onClick={() => setTab(id)}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all
                  ${tab === id ? 'bg-virens-green/12 text-virens-green border border-virens-green/15' : 'text-virens-white-muted hover:text-virens-white hover:bg-white/5'}`}>
                <Icon size={16} strokeWidth={1.8} />{label}
              </button>
            ))}
          </nav>
          <AnimatePresence mode="wait">
            <motion.div key={tab} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }} className="glass-card p-6 flex flex-col gap-5">
              {tab === 'profile' && <>
                <h2 className="font-display font-semibold text-virens-white">Profile Information</h2>
                <Input
                  label="Display Name"
                  value={profile.displayName}
                  maxLength={60}
                  onChange={(e) => setProfile((p) => ({ ...p, displayName: e.target.value }))}
                />
                <Textarea
                  label="Bio"
                  rows={3}
                  maxLength={500}
                  value={profile.bio}
                  onChange={(e) => setProfile((p) => ({ ...p, bio: e.target.value }))}
                />
                <Input
                  label="Website"
                  type="url"
                  placeholder="https://"
                  leftIcon={<Link2 size={14} />}
                  value={profile.websiteUrl}
                  onChange={(e) => setProfile((p) => ({ ...p, websiteUrl: e.target.value }))}
                />
                <Button
                  onClick={() => profileMutation.mutate()}
                  loading={profileMutation.isPending}
                  disabled={!profile.displayName.trim()}
                >
                  Save Changes
                </Button>
              </>}
              {tab === 'privacy' && <>
                <h2 className="font-display font-semibold text-virens-white">Privacy & Content</h2>
                <Toggle
                  label="Private Account"
                  description="Only approved followers can see your pins"
                  checked={user.isPrivate}
                  disabled={privacyMutation.isPending}
                  onChange={(value) => privacyMutation.mutate(value)}
                />
                <div className="border-t border-white/6" />
                <h2 className="font-display font-semibold text-virens-white">Feed Preferences</h2>
                <Toggle label="Show Sensitive Content" description="Display content marked as sensitive" checked={showSensitiveContent} onChange={toggleSensitiveContent} />
                <Toggle label="Show AI-Generated Content" description="Display pins marked as AI-generated" checked={showAIContent} onChange={toggleAIContent} />
              </>}
              {tab === 'notifications' && <>
                <h2 className="font-display font-semibold text-virens-white">Notification Preferences</h2>
                {NOTIFICATION_ITEMS.map((label) => (
                  <Toggle
                    key={label}
                    label={label}
                    checked={Boolean(notificationPrefs[label])}
                    onChange={() => toggleNotification(label)}
                  />
                ))}
                <p className="text-xs text-virens-white-muted">Preferences are saved in this browser.</p>
              </>}
              {tab === 'security' && <>
                <h2 className="font-display font-semibold text-virens-white">Change Password</h2>
                <Input
                  label="Current Password"
                  type="password"
                  value={password.current}
                  onChange={(e) => setPassword((p) => ({ ...p, current: e.target.value }))}
                />
                <Input
                  label="New Password"
                  type="password"
                  hint="Min 8 characters"
                  value={password.next}
                  onChange={(e) => setPassword((p) => ({ ...p, next: e.target.value }))}
                />
                <Input
                  label="Confirm New Password"
                  type="password"
                  value={password.confirm}
                  error={passwordError}
                  onChange={(e) => setPassword((p) => ({ ...p, confirm: e.target.value }))}
                />
                <Button
                  onClick={() => passwordMutation.mutate()}
                  loading={passwordMutation.isPending}
                  disabled={!canSubmitPassword}
                >
                  Update Password
                </Button>
                <div className="border-t border-white/6" />
                <div className="p-4 rounded-xl bg-virens-error/8 border border-virens-error/20 flex items-start gap-3">
                  <AlertCircle size={16} className="text-virens-error flex-shrink-0 mt-0.5" />
                  <div>
                    <p className="text-sm font-semibold text-virens-white">Delete Account</p>
                    <p className="text-xs text-virens-white-muted mt-0.5">Permanently delete your account and all locally stored data.</p>
                    <button
                      onClick={() => setConfirmDelete(true)}
                      className="text-xs text-virens-error mt-2 font-medium hover:text-virens-error/80"
                    >
                      Delete my account
                    </button>
                  </div>
                </div>
              </>}
              {tab === 'payouts' && <>
                <h2 className="font-display font-semibold text-virens-white">Nigerian Bank Account</h2>
                <p className="text-sm text-virens-white-muted">Payouts are simulated locally. Minimum mock withdrawal: ₦10,000.</p>
                <Input label="Bank Code" placeholder="e.g. 044" value={bankCode} onChange={(e) => setBankCode(e.target.value)} />
                <Input label="Account Number" maxLength={10} value={accountNumber} onChange={(e) => setAccountNumber(e.target.value)} />
                <Input label="Account Name" value={accountName} onChange={(e) => setAccountName(e.target.value)} />
                <Button
                  onClick={() => payoutMutation.mutate()}
                  loading={payoutMutation.isPending}
                  disabled={!bankCode || !accountNumber || !accountName}
                >
                  Save Bank Details
                </Button>
              </>}
              {tab === 'subscription' && <>
                <h2 className="font-display font-semibold text-virens-white">Current Plan</h2>
                <div className="p-4 glass rounded-xl border border-virens-green/20 flex items-center justify-between">
                  <div>
                    <p className="font-display font-bold text-virens-white capitalize">
                      {user.subscriptionTier === 'none' ? 'Free Plan' : (SUBSCRIPTION_TIERS as Record<string,{name:string;price:number}>)[user.subscriptionTier]?.name}
                    </p>
                    {user.subscriptionTier !== 'none' && (
                      <p className="text-xs text-virens-white-muted mt-0.5">
                        ₦{(SUBSCRIPTION_TIERS as Record<string,{price:number}>)[user.subscriptionTier]?.price.toLocaleString()}/mo
                      </p>
                    )}
                  </div>
                  {user.subscriptionTier !== 'none' && (
                    <span className="badge-green text-xs flex items-center gap-1"><Check size={10} />Active</span>
                  )}
                </div>
                {user.subscriptionTier === 'none'
                  ? <Link to="/subscribe" className="btn-primary text-center text-sm">Upgrade Plan</Link>
                  : <button
                      onClick={() => cancelSubscription.mutate()}
                      disabled={cancelSubscription.isPending}
                      className="text-sm text-virens-white-muted hover:text-virens-error transition-colors disabled:opacity-50"
                    >
                      Cancel subscription
                    </button>
                }
              </>}
            </motion.div>
          </AnimatePresence>
        </div>
      </div>

      <Modal open={confirmDelete} onClose={() => setConfirmDelete(false)} title="Delete account?">
        <div className="p-5 flex flex-col gap-4">
          <p className="text-sm text-virens-white-muted">
            This removes your profile, pins and collections from this browser. Seeded demo data can be
            restored by clearing site data.
          </p>
          <div className="flex gap-3">
            <Button variant="secondary" fullWidth onClick={() => setConfirmDelete(false)}>Cancel</Button>
            <Button
              variant="danger"
              fullWidth
              loading={deleteAccount.isPending}
              onClick={() => deleteAccount.mutate()}
            >
              Delete account
            </Button>
          </div>
        </div>
      </Modal>
    </>
  )
}
