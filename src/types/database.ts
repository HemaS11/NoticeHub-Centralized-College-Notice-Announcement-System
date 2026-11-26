export type UserRole = 'staff' | 'student'
export type NoticeStatus = 'draft' | 'published' | 'archived'

export interface Profile {
  id: string
  full_name: string
  email: string
  role: UserRole
  created_at: string
}

export interface Notice {
  id: string
  title: string
  content: string
  category: string
  status: NoticeStatus
  attachment_url: string | null
  attachment_name: string | null
  created_by: string
  created_at: string
  updated_at: string
}

export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: Profile
        Insert: {
          id: string
          full_name: string
          email: string
          role?: UserRole
          created_at?: string
        }
        Update: {
          id?: string
          full_name?: string
          email?: string
          role?: UserRole
          created_at?: string
        }
        Relationships: []
      }
      notices: {
        Row: Notice
        Insert: {
          id?: string
          title: string
          content: string
          category: string
          status?: NoticeStatus
          attachment_url?: string | null
          attachment_name?: string | null
          created_by: string
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          title?: string
          content?: string
          category?: string
          status?: NoticeStatus
          attachment_url?: string | null
          attachment_name?: string | null
          created_by?: string
          created_at?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: 'notices_created_by_fkey'
            columns: ['created_by']
            isOneToOne: false
            referencedRelation: 'profiles'
            referencedColumns: ['id']
          },
        ]
      }
    }
    Views: Record<string, never>
    Functions: Record<string, never>
    Enums: Record<string, never>
    CompositeTypes: Record<string, never>
  }
}
