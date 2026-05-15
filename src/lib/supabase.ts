import { createClient } from '@supabase/supabase-js'

const supabaseUrl = 'https://owrjasyqsyzeiibxwaym.supabase.co'
const supabaseKey = 'sb_publishable_qHDiUnNTpmg3NtZ_IMbMPg_4NqzS57R'

export const supabase = createClient(supabaseUrl, supabaseKey, {
  auth: {
    persistSession:    false,
    autoRefreshToken:  false,
    detectSessionInUrl: false,
    flow: 'implicit',
  },
})

// ═══════════════════════════════════════════════════════════════════════════
// Types
// ═══════════════════════════════════════════════════════════════════════════

export type UserRole = 'viewer' | 'editor' | 'employee' | 'admin' | 'super_admin'
export type AccountType = 'individual' | 'employee'

export interface UserProfile {
  id:           string
  user_id:      string
  name:         string
  email:        string
  role:         UserRole
  account_type: AccountType
  is_online:    boolean
  last_seen:    string | null
  last_login:   string | null
  deleted_at:   string | null
  created_at:   string
  updated_at:   string
}

export interface TimeLog {
  id: string
  user_id: string
  project_id: string | null
  task_description: string | null
  start_time: string
  end_time: string | null
  duration_hours: number
  status: 'pending' | 'approved' | 'rejected'
  billable_rate: number | null
  activity_score: number | null
  created_at: string
  updated_at: string
  approved_by: string | null
  approved_at: string | null
  rejection_reason: string | null
}

export interface TimerSession {
  id: string
  user_id: string
  project_id: string | null
  task_description: string | null
  start_time: string
  is_active: boolean
  last_activity: string
  activity_data: Record<string, any>
  created_at: string
}

export interface ActivityTracking {
  id: string
  user_id: string
  session_id: string
  timestamp: string
  keyboard_events: number
  mouse_events: number
  app_focus_score: number
  total_score: number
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
        .eq('id', userId)
        .single()

      if (error) {
        console.error('❌ Error fetching profile with id:', error)
        // If id doesn't work, try user_id
        const { data: data2, error: error2 } = await supabase
          .from('user_profiles')
          .select('*')
          .eq('user_id', userId)
          .single()

        if (error2) {
          console.error('❌ Error fetching profile with user_id:', error2)
          // Return a minimal profile to prevent app from crashing
          return {
            data: {
              user_id: userId,
              id: userId,
              name: 'User',
              email: '',
              role: 'employee',
              account_type: 'individual',
              is_online: false,
              last_seen: new Date().toISOString(),
              last_login: new Date().toISOString(),
              deleted_at: null,
              created_at: new Date().toISOString(),
              updated_at: new Date().toISOString()
            } as UserProfile,
            error: null
          }
        }
        return { data: data2 as UserProfile | null, error: error2 }
      }
      return { data: data as UserProfile | null, error }
    } catch (err) {
      console.error('❌ Exception in getMyProfile:', err)
      // Return a minimal profile to prevent app from crashing
      return {
        data: {
          user_id: userId,
          id: userId,
          name: 'User',
          email: '',
          role: 'employee',
          account_type: 'individual',
          is_online: false,
          last_seen: new Date().toISOString(),
          last_login: new Date().toISOString(),
          deleted_at: null,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString()
        } as UserProfile,
        error: null
      }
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
      default:             return '/dashboard'
    }
  },

  // ═══════════════════════════════════════════════════════════════════════════
  // TIME TRACKING HELPERS
  // ═══════════════════════════════════════════════════════════════════════════

  /**
   * CREATE TIME LOG ENTRY
   */
  async createTimeLog(timeLog: {
    user_id: string
    project_id?: string
    task_description?: string
    start_time: string
    end_time?: string
    duration_hours: number
    billable_rate?: number
    activity_score?: number
  }) {
    try {
      const { data, error } = await supabase
        .from('time_logs')
        .insert({
          user_id: timeLog.user_id,
          project_id: timeLog.project_id || null,
          task_description: timeLog.task_description || null,
          start_time: timeLog.start_time,
          end_time: timeLog.end_time || null,
          duration_hours: timeLog.duration_hours,
          status: 'pending',
          billable_rate: timeLog.billable_rate || null,
          activity_score: timeLog.activity_score || null,
        })
        .select()
        .single()

      if (error) {
        console.error('❌ Error creating time log:', error)
        return { data: null, error }
      }
      return { data: data as TimeLog, error: null }
    } catch (err) {
      return { data: null, error: err }
    }
  },

  /**
   * GET TIME LOGS WITH FILTERS
   */
  async getTimeLogs(filters: {
    user_id?: string
    project_id?: string
    status?: 'pending' | 'approved' | 'rejected'
    start_date?: string
    end_date?: string
    limit?: number
  } = {}) {
    try {
      let query = supabase
        .from('time_logs')
        .select(`
          *,
          user_profiles:user_id (name, email, department),
          projects:project_id (name)
        `)

      if (filters.user_id) {
        query = query.eq('user_id', filters.user_id)
      }
      if (filters.project_id) {
        query = query.eq('project_id', filters.project_id)
      }
      if (filters.status) {
        query = query.eq('status', filters.status)
      }
      if (filters.start_date) {
        query = query.gte('start_time', filters.start_date)
      }
      if (filters.end_date) {
        query = query.lte('start_time', filters.end_date)
      }

      query = query.order('created_at', { ascending: false })

      if (filters.limit) {
        query = query.limit(filters.limit)
      }

      const { data, error } = await query

      if (error) {
        console.error('❌ Error fetching time logs:', error)
        return { data: [], error }
      }
      return { data: data as any[], error: null }
    } catch (err) {
      return { data: [], error: err }
    }
  },

  /**
   * UPDATE TIME LOG STATUS (APPROVE/REJECT)
   */
  async updateTimeLogStatus(
    timeLogId: string,
    status: 'approved' | 'rejected',
    approvedBy: string,
    rejectionReason?: string
  ) {
    try {
      const updateData: any = {
        status,
        approved_by: approvedBy,
        approved_at: new Date().toISOString(),
      }

      if (status === 'rejected' && rejectionReason) {
        updateData.rejection_reason = rejectionReason
      }

      const { data, error } = await supabase
        .from('time_logs')
        .update(updateData)
        .eq('id', timeLogId)
        .select()
        .single()

      if (error) {
        console.error('❌ Error updating time log status:', error)
        return { data: null, error }
      }
      return { data: data as TimeLog, error: null }
    } catch (err) {
      return { data: null, error: err }
    }
  },

  /**
   * START TIMER SESSION
   */
  async startTimerSession(session: {
    user_id: string
    project_id?: string
    task_description?: string
  }) {
    try {
      const { data, error } = await supabase
        .from('timer_sessions')
        .insert({
          user_id: session.user_id,
          project_id: session.project_id || null,
          task_description: session.task_description || null,
          start_time: new Date().toISOString(),
          is_active: true,
          last_activity: new Date().toISOString(),
          activity_data: {},
        })
        .select()
        .single()

      if (error) {
        console.error('❌ Error starting timer session:', error)
        return { data: null, error }
      }
      return { data: data as TimerSession, error: null }
    } catch (err) {
      return { data: null, error: err }
    }
  },

  /**
   * STOP TIMER SESSION AND CREATE TIME LOG
   */
  async stopTimerSession(sessionId: string, durationHours: number, activityScore?: number) {
    try {
      // Get the session details first
      const { data: session, error: sessionError } = await supabase
        .from('timer_sessions')
        .select('*')
        .eq('id', sessionId)
        .single()

      if (sessionError || !session) {
        return { data: null, error: sessionError || new Error('Session not found') }
      }

      // Stop the session
      const { error: stopError } = await supabase
        .from('timer_sessions')
        .update({
          is_active: false,
        })
        .eq('id', sessionId)

      if (stopError) {
        return { data: null, error: stopError }
      }

      // Create time log from session
      const { data: timeLog, error: logError } = await this.createTimeLog({
        user_id: session.user_id,
        project_id: session.project_id || undefined,
        task_description: session.task_description || undefined,
        start_time: session.start_time,
        end_time: new Date().toISOString(),
        duration_hours: durationHours,
        activity_score: activityScore,
      })

      if (logError) {
        return { data: null, error: logError }
      }

      return { data: timeLog, error: null }
    } catch (err) {
      return { data: null, error: err }
    }
  },

  /**
   * GET ACTIVE TIMER SESSION FOR USER
   */
  async getActiveTimerSession(userId: string) {
    try {
      const { data, error } = await supabase
        .from('timer_sessions')
        .select('*')
        .eq('user_id', userId)
        .eq('is_active', true)
        .single()

      if (error && error.code !== 'PGRST116') {
        console.error('❌ Error fetching active timer session:', error)
        return { data: null, error }
      }
      return { data: data as TimerSession | null, error: null }
    } catch (err) {
      return { data: null, error: err }
    }
  },

  /**
   * LOG ACTIVITY DATA
   */
  async logActivityData(activity: {
    user_id: string
    session_id: string
    keyboard_events: number
    mouse_events: number
    app_focus_score: number
    total_score: number
  }) {
    try {
      const { error } = await supabase
        .from('activity_tracking')
        .insert({
          user_id: activity.user_id,
          session_id: activity.session_id,
          timestamp: new Date().toISOString(),
          keyboard_events: activity.keyboard_events,
          mouse_events: activity.mouse_events,
          app_focus_score: activity.app_focus_score,
          total_score: activity.total_score,
        })

      if (error) {
        console.error('❌ Error logging activity data:', error)
        return { error }
      }
      return { error: null }
    } catch (err) {
      return { error: err }
    }
  },

  /**
   * GET TIME LOGS BY DEPARTMENT (ADMIN)
   */
  async getTimeLogsByDepartment(department: string, filters: {
    start_date?: string
    end_date?: string
    status?: string
  } = {}) {
    try {
      let query = supabase
        .from('time_logs')
        .select(`
          *,
          user_profiles:user_id (name, email, department)
        `)
        .eq('user_profiles.department', department)

      if (filters.start_date) {
        query = query.gte('start_time', filters.start_date)
      }
      if (filters.end_date) {
        query = query.lte('start_time', filters.end_date)
      }
      if (filters.status) {
        query = query.eq('status', filters.status)
      }

      query = query.order('created_at', { ascending: false })

      const { data, error } = await query

      if (error) {
        console.error('❌ Error fetching time logs by department:', error)
        return { data: [], error }
      }
      return { data: data as any[], error: null }
    } catch (err) {
      return { data: [], error: err }
    }
  },

  /**
   * GET USER'S BILLABLE RATE
   */
  async getUserBillableRate(userId: string) {
    try {
      // For now, return a default rate. This can be enhanced to fetch from user_profiles or a separate rates table
      const { data, error } = await supabase
        .from('user_profiles')
        .select('role, department')
        .eq('user_id', userId)
        .single()

      if (error) {
        return { rate: 50, error } // Default rate
      }

      // Simple rate calculation based on role (can be customized)
      const rateMap: Record<string, number> = {
        admin: 100,
        employee: 50,
        manager: 75,
        super_admin: 120,
      }

      return { rate: rateMap[data?.role || 'employee'] || 50, error: null }
    } catch (err) {
      return { rate: 50, error: err }
    }
  },

  /**
   * GET ALL TIME LOGS (ADMIN)
   */
  async getAllTimeLogs(filters: {
    start_date?: string
    end_date?: string
    status?: string
    department?: string
    limit?: number
  } = {}) {
    try {
      let query = supabase
        .from('time_logs')
        .select(`
          *,
          user_profiles:user_id (name, email, department),
          projects:project_id (name)
        `)

      if (filters.start_date) {
        query = query.gte('start_time', filters.start_date)
      }
      if (filters.end_date) {
        query = query.lte('start_time', filters.end_date)
      }
      if (filters.status) {
        query = query.eq('status', filters.status)
      }
      if (filters.department) {
        query = query.eq('user_profiles.department', filters.department)
      }

      query = query.order('created_at', { ascending: false })

      if (filters.limit) {
        query = query.limit(filters.limit)
      }

      const { data, error } = await query

      if (error) {
        console.error('❌ Error fetching all time logs:', error)
        return { data: [], error }
      }
      return { data: data as any[], error: null }
    } catch (err) {
      return { data: [], error: err }
    }
  },

  /**
   * GET TIME LOGS STATS
   */
  async getTimeLogsStats(filters: {
    user_id?: string
    department?: string
    start_date?: string
    end_date?: string
  } = {}) {
    try {
      let query = supabase
        .from('time_logs')
        .select('duration_hours, status, created_at, user_profiles!inner (department)')

      if (filters.user_id) {
        query = query.eq('user_id', filters.user_id)
      }
      if (filters.department) {
        query = query.eq('user_profiles.department', filters.department)
      }
      if (filters.start_date) {
        query = query.gte('created_at', filters.start_date)
      }
      if (filters.end_date) {
        query = query.lte('created_at', filters.end_date)
      }

      const { data, error } = await query

      if (error) {
        console.error('❌ Error fetching time logs stats:', error)
        return { stats: null, error }
      }

      // Calculate stats
      const totalHours = data?.reduce((sum, log) => sum + (log.duration_hours || 0), 0) || 0
      const pendingCount = data?.filter(log => log.status === 'pending').length || 0
      const approvedCount = data?.filter(log => log.status === 'approved').length || 0
      const rejectedCount = data?.filter(log => log.status === 'rejected').length || 0

      return {
        stats: {
          total_hours: Math.round(totalHours * 100) / 100,
          pending_count: pendingCount,
          approved_count: approvedCount,
          rejected_count: rejectedCount,
          total_count: data?.length || 0,
        },
        error: null,
      }
    } catch (err) {
      return { stats: null, error: err }
    }
  },

  /**
   * APPROVE TIME LOG
   */
  async approveTimeLog(timeLogId: string, approvedBy: string) {
    return this.updateTimeLogStatus(timeLogId, 'approved', approvedBy)
  },

  /**
   * REJECT TIME LOG
   */
  async rejectTimeLog(timeLogId: string, approvedBy: string, reason?: string) {
    return this.updateTimeLogStatus(timeLogId, 'rejected', approvedBy, reason)
  },

  /**
   * GET EMPLOYEE TIME SUMMARY
   */
  async getEmployeeTimeSummary(userId: string, startDate?: string, endDate?: string) {
    try {
      let query = supabase
        .from('time_logs')
        .select('*')
        .eq('user_id', userId)

      if (startDate) {
        query = query.gte('start_time', startDate)
      }
      if (endDate) {
        query = query.lte('start_time', endDate)
      }

      query = query.order('start_time', { ascending: false })

      const { data, error } = await query

      if (error) {
        console.error('❌ Error fetching employee time summary:', error)
        return { summary: null, error }
      }

      const totalHours = data?.reduce((sum, log) => sum + (log.duration_hours || 0), 0) || 0

      // Get today's hours
      const today = new Date().toISOString().split('T')[0]
      const todayHours = data
        ?.filter(log => log.start_time.startsWith(today))
        .reduce((sum, log) => sum + (log.duration_hours || 0), 0) || 0

      // Get this week's hours
      const weekAgo = new Date()
      weekAgo.setDate(weekAgo.getDate() - 7)
      const weekHours = data
        ?.filter(log => new Date(log.start_time) >= weekAgo)
        .reduce((sum, log) => sum + (log.duration_hours || 0), 0) || 0

      return {
        summary: {
          total_hours: Math.round(totalHours * 100) / 100,
          today_hours: Math.round(todayHours * 100) / 100,
          week_hours: Math.round(weekHours * 100) / 100,
          total_entries: data?.length || 0,
          pending_entries: data?.filter(log => log.status === 'pending').length || 0,
          approved_entries: data?.filter(log => log.status === 'approved').length || 0,
        },
        error: null,
      }
    } catch (err) {
      return { summary: null, error: err }
    }
  },

  /**
   * GET ACTIVE TIMERS COUNT (ADMIN)
   */
  async getActiveTimersCount() {
    try {
      const { data, error } = await supabase
        .from('timer_sessions')
        .select('id', { count: 'exact', head: true })
        .eq('is_active', true)

      if (error) {
        console.error('❌ Error fetching active timers count:', error)
        return { count: 0, error }
      }
      return { count: data || 0, error: null }
    } catch (err) {
      return { count: 0, error: err }
    }
  },
}