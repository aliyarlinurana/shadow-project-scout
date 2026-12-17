export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "17.2"
  }
  public: {
    Tables: {
      gigs: {
        Row: {
          acceptance_criteria: string[]
          claim_deadline: string | null
          claimed_by: string | null
          company_id: string | null
          company_name: string
          created_at: string
          description: string
          estimated_minutes: number
          id: string
          slug: string
          status: Database["public"]["Enums"]["gig_status"]
          tech_stack: string[]
          title: string
        }
        ComputedFields: never
        Insert: {
          acceptance_criteria: string[]
          claim_deadline?: string | null
          claimed_by?: string | null
          company_id?: string | null
          company_name: string
          created_at?: string
          description?: string
          estimated_minutes: number
          id?: string
          slug: string
          status?: Database["public"]["Enums"]["gig_status"]
          tech_stack?: string[]
          title: string
        }
        Update: {
          acceptance_criteria?: string[]
          claim_deadline?: string | null
          claimed_by?: string | null
          company_id?: string | null
          company_name?: string
          created_at?: string
          description?: string
          estimated_minutes?: number
          id?: string
          slug?: string
          status?: Database["public"]["Enums"]["gig_status"]
          tech_stack?: string[]
          title?: string
        }
        Relationships: [
          {
            foreignKeyName: "gigs_claimed_by_fkey"
            columns: ["claimed_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "gigs_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          bio: string
          company_name: string
          created_at: string
          field_of_study: string
          full_name: string
          github_url: string
          graduation_year: string
          id: string
          level: string
          linkedin_url: string
          major: string
          skills: string[]
          university: string
          updated_at: string
          username: string | null
        }
        ComputedFields: never
        Insert: {
          bio?: string
          company_name?: string
          created_at?: string
          field_of_study?: string
          full_name?: string
          github_url?: string
          graduation_year?: string
          id: string
          level?: string
          linkedin_url?: string
          major?: string
          skills?: string[]
          university?: string
          updated_at?: string
          username?: string | null
        }
        Update: {
          bio?: string
          company_name?: string
          created_at?: string
          field_of_study?: string
          full_name?: string
          github_url?: string
          graduation_year?: string
          id?: string
          level?: string
          linkedin_url?: string
          major?: string
          skills?: string[]
          university?: string
          updated_at?: string
          username?: string | null
        }
        Relationships: []
      }
      submissions: {
        Row: {
          ai_criteria: NonNullable<Json>
          ai_feedback: string
          ai_status: Database["public"]["Enums"]["ai_verdict"]
          created_at: string
          criteria_confirmed: boolean[]
          gig_id: string
          id: string
          repo_url: string
          reviewed_at: string | null
          reviewed_by: string | null
          snippet: string
          status: Database["public"]["Enums"]["submission_status"]
          student_id: string
        }
        ComputedFields: never
        Insert: {
          ai_criteria: NonNullable<Json>
          ai_feedback: string
          ai_status: Database["public"]["Enums"]["ai_verdict"]
          created_at?: string
          criteria_confirmed: boolean[]
          gig_id: string
          id?: string
          repo_url: string
          reviewed_at?: string | null
          reviewed_by?: string | null
          snippet: string
          status: Database["public"]["Enums"]["submission_status"]
          student_id: string
        }
        Update: {
          ai_criteria?: NonNullable<Json>
          ai_feedback?: string
          ai_status?: Database["public"]["Enums"]["ai_verdict"]
          created_at?: string
          criteria_confirmed?: boolean[]
          gig_id?: string
          id?: string
          repo_url?: string
          reviewed_at?: string | null
          reviewed_by?: string | null
          snippet?: string
          status?: Database["public"]["Enums"]["submission_status"]
          student_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "submissions_gig_id_fkey"
            columns: ["gig_id"]
            isOneToOne: false
            referencedRelation: "gigs"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "submissions_reviewed_by_fkey"
            columns: ["reviewed_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "submissions_student_id_fkey"
            columns: ["student_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      user_roles: {
        Row: {
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        ComputedFields: never
        Insert: {
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      approve_submission: { Args: { p_submission_id: string }; Returns: Json }
      claim_gig: {
        Args: { p_gig_id: string }
        Returns: {
          acceptance_criteria: string[]
          claim_deadline: string | null
          claimed_by: string | null
          company_id: string | null
          company_name: string
          created_at: string
          description: string
          estimated_minutes: number
          id: string
          slug: string
          status: Database["public"]["Enums"]["gig_status"]
          tech_stack: string[]
          title: string
        }
        SetofOptions: {
          from: "*"
          to: "gigs"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      company_review_queue: {
        Args: Record<PropertyKey, never>
        Returns: {
          ai_criteria: Json
          ai_feedback: string
          ai_status: Database["public"]["Enums"]["ai_verdict"]
          company_name: string
          criteria_confirmed: boolean[]
          gig_id: string
          gig_title: string
          repo_url: string
          reviewed_at: string
          snippet: string
          status: Database["public"]["Enums"]["submission_status"]
          student_name: string
          submission_id: string
          submitted_at: string
        }[]
      }
      finalize_submission: {
        Args: {
          p_ai_criteria: Json
          p_ai_feedback: string
          p_ai_status: Database["public"]["Enums"]["ai_verdict"]
          p_criteria_confirmed: boolean[]
          p_gig_id: string
          p_repo_url: string
          p_snippet: string
        }
        Returns: {
          ai_criteria: NonNullable<Json>
          ai_feedback: string
          ai_status: Database["public"]["Enums"]["ai_verdict"]
          created_at: string
          criteria_confirmed: boolean[]
          gig_id: string
          id: string
          repo_url: string
          reviewed_at: string | null
          reviewed_by: string | null
          snippet: string
          status: Database["public"]["Enums"]["submission_status"]
          student_id: string
        }
        SetofOptions: {
          from: "*"
          to: "submissions"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
    }
    Enums: {
      ai_verdict: "passed" | "needs_revision"
      app_role: "student" | "company"
      gig_status: "open" | "claimed" | "pending_approval" | "verified"
      submission_status:
        | "needs_revision"
        | "pending_company_approval"
        | "verified"
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {
      ai_verdict: ["passed", "needs_revision"],
      app_role: ["student", "company"],
      gig_status: ["open", "claimed", "pending_approval", "verified"],
      submission_status: [
        "needs_revision",
        "pending_company_approval",
        "verified",
      ],
    },
  },
} as const
