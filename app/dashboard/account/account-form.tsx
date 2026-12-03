'use client'

import { useCallback, useEffect, useState } from 'react'
import { getProfile, updateProfile } from '@/services/user'
import { createClient } from '@/utils/supabase/client'

const minimum_password_length = 8

type Claims = { sub: string; email?: string; [key: string]: unknown }

export default function AccountForm({ claims }: { claims: Claims | null }) {
  const [loading, setLoading] = useState(true)
  const [bio, setBio] = useState<string | null>(null)
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [passwordLoading, setPasswordLoading] = useState(false)

  const getOwnProfile = useCallback(async () => {
    try {
      if (!claims?.sub) {
        setLoading(false)
        return
      }

      setLoading(true)

      const { data, error } = await getProfile(claims.sub)
      if (error) {
        throw new Error(error)
      }

      if (data) {
        setBio(data.bio)
      }
    } catch (error) {
      console.log(error)
      alert('Error loading user data!')
    } finally {
      setLoading(false)
    }
  }, [claims])

  useEffect(() => {
    getOwnProfile()
  }, [claims, getOwnProfile])

  async function updateOwnProfile({bio}: {bio: string | null}) {
    try {
      if (!claims?.sub) {
        alert('You must be logged in to update your profile')
        return
      }

      setLoading(true)
  
      const { error } = await updateProfile({
        bio,
        updated_at: new Date().toISOString(),
      });
      if (error) {
        throw new Error(error)
      }
    } catch (error) {
      alert('Error updating the data!')
      console.log(error)
    } finally {
      setLoading(false)
    }
  }

  
  async function updatePassword() {
    if (!claims?.sub) {
      alert('You must be logged in to update your password')
      return
    }
    if(password.length<minimum_password_length) {
      alert(`Password must be at least ${minimum_password_length} characters long`)
      return
    }
    if(password !== confirmPassword) {
      alert('Passwords do not match')
      return
    }
    try{
      setPasswordLoading(true)
      const supabase = createClient()
      const { error } = await supabase.auth.updateUser({ password : password})
      if (error) {
        throw new Error(error.message)
      }
      alert('Password updated successfully')
      setPassword('')
      setConfirmPassword('')
    }catch (error) {
      console.log(error)
      alert('Error updating password!')
    }finally {
      setPasswordLoading(false)
    }
  }
    

  return (
    <div className="form-widget profile-form">
      <div className="profile-field">
        <label htmlFor="email">UF Email</label>
        <input
          id="email"
          type="text"
          value={claims?.email || 'Unknown'}
          readOnly
        />
      </div>
      <div className="profile-field">
        <label htmlFor="bio">Bio</label>
        <input
          id="bio"
          type="text"
          value={bio ? bio : ''}
          placeholder='Your bio...'
          onChange={(e) => setBio(e.target.value)}
        />
      </div>

      <div>
        <button
          className="button primary block profile-submit"
          onClick={() => updateOwnProfile({bio})}
          disabled={loading}
        >
          {loading ? 'Loading ...' : 'Update'}
        </button>
      </div>

      <div className="profile-field">
        <label htmlFor="password">New Password</label>
        <input
          id="password"
          type="password"
          value={password}
          autoComplete="new-password"
          placeholder='Your password...'
          onChange={(e) => setPassword(e.target.value)}
        />
      </div>

      <div className="profile-field">
        <label htmlFor="confirm-password">Confirm Password</label>
        <input
          id="confirm-password"
          type="password"
          value={confirmPassword}
          autoComplete="new-password"
          placeholder='Your password...'
          onChange={(e) => setConfirmPassword(e.target.value)}
        />
      </div>

      <div>
        <button
          className="button primary block profile-submit"
          onClick={() => updatePassword()}
          disabled={passwordLoading}
        >
          {passwordLoading ? 'Loading ...' : 'Set / Change Password'}
        </button>
      </div>

      <div>
        <form action="/auth/signout" method="post">
          <button className="button block profile-signout" type="submit">
            Sign out
          </button>
        </form>
      </div>
    </div>
  )
}