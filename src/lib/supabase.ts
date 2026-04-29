import { createClient } from '@supabase/supabase-js'

const supabaseUrl = 'https://owrjasyqsyzeiibxwaym.supabase.co'
const supabaseKey = 'sb_publishable_qHDiUnNTpmg3NtZ_IMbMPg_4NqzS57R'

export const supabase = createClient(supabaseUrl, supabaseKey, {
  auth: {
    persistSession:    true,
    autoRefreshToken:  true,
    detectSessionInUrl: true,
  },
})

// ═══════════════════════════════════════════════════════════════════════════
// Types
// ═══════════════════════════════════════════════════════════════════════════

export type UserRole = 'viewer' | 'editor' | 'employee' | 'admin' | 'super_admin'
export type AccountType = 'individual' | 'organization' | 'employee'

export interface UserProfile {
  id:           string
  user_id:      string
  name:         string
  email:        string
  role:         UserRole
  account_type: AccountType
  org_name:     string | null
  subdomain:    string | null
  is_online:    boolean
  last_seen:    string | null
  last_login:   string | null
  deleted_at:   string | null
  created_at:   string
  updated_at:   string
}

// ═══════════════════════════════════════════════════════════════════════════
// Database Helpers
// ═══════════════════════════════════════════════════════════════════════════

export const dbHelpers = {

  /**
   * CREATE USER PROFILE AFTER SIGNUP
   * Uses upsert so it never fails if the row already exists.
   */
  async createUserProfile(profile: {
    user_id:      string
    name:         string
    email:        string
    role?:        UserRole
    account_type?: AccountType
    org_name?:    string
    subdomain?:   string
  }) {
    try {
      if (!profile.user_id || !profile.email) {
        return { data: null, error: new Error('user_id and email are required') }
      }

      const now = new Date().toISOString()

      const userData = {
        user_id:      profile.user_id,
        name:         profile.name         || 'User',
        email:        profile.email,
        role:         profile.role         || 'viewer',
        account_type: profile.account_type || 'individual',
        org_name:     profile.org_name     || null,
        subdomain:    profile.subdomain    || null,
        is_online:    false,
        last_seen:    now,
        last_login:   now,
        created_at:   now,
        updated_at:   now,
      }

      const { data, error } = await supabase
        .from('user_profiles')
        .upsert([userData], { onConflict: 'user_id' })
        .select()
        .single()

      if (error) {
        console.error('❌ DB error creating profile:', error)
        return { data: null, error }
      }

      console.log('✅ User profile saved:', data)
      return { data, error: null }

    } catch (err) {
      console.error('❌ Exception creating profile:', err)
      return { data: null, error: err instanceof Error ? err : new Error('Unknown error') }
    }
  },

  /**
   * GET CURRENT USER'S PROFILE
   */
  async getMyProfile(userId: string) {
    try {
      const { data, error } = await supabase
        .from('user_profiles')
        .select('*')
        .eq('user_id', userId)
        .single()

      if (error && error.code !== 'PGRST116') {
        console.error('❌ Error fetching profile:', error)
      }
      return { data: data as UserProfile | null, error }
    } catch (err) {
      return { data: null, error: err }
    }
  },

  /**
   * GET ALL USER PROFILES (ADMIN ONLY)
   */
  async getAllProfiles() {
    try {
      const { data, error } = await supabase
        .from('user_profiles')
        .select('*')
        .is('deleted_at', null)          // exclude soft-deleted
        .order('created_at', { ascending: false })

      if (error) {
        console.error('❌ Error fetching all profiles:', error)
        return { data: [] as UserProfile[], error }
      }
      return { data: (data || []) as UserProfile[], error: null }
    } catch (err) {
      return { data: [] as UserProfile[], error: err }
    }
  },

  /**
   * UPDATE USER ROLE
   */
  async updateUserRole(userId: string, role: UserRole) {
    try {
      const { data, error } = await supabase
        .from('user_profiles')
        .update({ role, updated_at: new Date().toISOString() })
        .eq('user_id', userId)
        .select()
        .single()

      if (error) {
        console.error('❌ Error updating role:', error)
        return { data: null, error }
      }
      return { data, error: null }
    } catch (err) {
      return { data: null, error: err }
    }
  },

  /**
   * UPDATE ONLINE / OFFLINE PRESENCE
   */
  async updatePresence(userId: string, isOnline: boolean) {
    try {
      const { error } = await supabase
        .from('user_profiles')
        .update({
          is_online: isOnline,
          last_seen: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        })
        .eq('user_id', userId)

      if (error) console.error('❌ Error updating presence:', error)
      return { error }
    } catch (err) {
      return { error: err }
    }
  },

  /**
   * UPDATE LAST LOGIN TIMESTAMP
   */
  async updateLastLogin(userId: string) {
    try {
      const { error } = await supabase
        .from('user_profiles')
        .update({
          last_login: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        })
        .eq('user_id', userId)

      if (error) console.error('❌ Error updating last login:', error)
      return { error }
    } catch (err) {
      return { error: err }
    }
  },

  /**
   * CHECK IF ANY ADMIN EXISTS
   * First signup becomes super_admin automatically.
   */
  async checkIfAdminExists(): Promise<boolean> {
    try {
      const { data, error } = await supabase
        .from('user_profiles')
        .select('id')
        .in('role', ['admin', 'super_admin'])
        .is('deleted_at', null)
        .limit(1)

      if (error) {
        console.error('❌ Error checking admin:', error)
        return false
      }
      return (data?.length ?? 0) > 0
    } catch {
      return false
    }
  },

  /**
   * SOFT-DELETE USER (ADMIN ONLY)
   */
  async deleteUser(userId: string) {
    try {
      const { error } = await supabase
        .from('user_profiles')
        .update({
          deleted_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        })
        .eq('user_id', userId)

      if (error) console.error('❌ Error deleting user:', error)
      return { error }
    } catch (err) {
      return { error: err }
    }
  },

  /**
   * GET ROLE-BASED REDIRECT PATH
   * Call this after login to route the user correctly.
   */
  getRoleRedirect(profile: UserProfile): string {
    switch (profile.account_type) {
      case 'individual':   return '/individual/dashboard'
      case 'employee':     return '/employee/dashboard'
      case 'organization': return '/org/admin/dashboard'
      default:             return '/dashboard'
    }
  },
}