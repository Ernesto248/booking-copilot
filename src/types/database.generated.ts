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
    PostgrestVersion: "14.5"
  }
  public: {
    Tables: {
      appointments: {
        Row: {
          artist_id: string
          base_amount: number | null
          client_id: string
          completed_at: string | null
          created_at: string
          deposit_amount: number | null
          deposit_paid_at: string | null
          discount_amount: number
          ends_at: string
          final_amount: number | null
          google_event_id: string | null
          id: string
          notes: string | null
          project_id: string | null
          source: string
          starts_at: string
          status: string
          sync_key: string
          title: string
          timezone: string
          tip_amount: number
          updated_at: string
        }
        Insert: {
          artist_id: string
          base_amount?: number | null
          client_id: string
          completed_at?: string | null
          created_at?: string
          deposit_amount?: number | null
          deposit_paid_at?: string | null
          discount_amount?: number
          ends_at: string
          final_amount?: number | null
          google_event_id?: string | null
          id?: string
          notes?: string | null
          project_id?: string | null
          source?: string
          starts_at: string
          status?: string
          sync_key?: string
          title?: string
          timezone: string
          tip_amount?: number
          updated_at?: string
        }
        Update: {
          artist_id?: string
          base_amount?: number | null
          client_id?: string
          completed_at?: string | null
          created_at?: string
          deposit_amount?: number | null
          deposit_paid_at?: string | null
          discount_amount?: number
          ends_at?: string
          final_amount?: number | null
          google_event_id?: string | null
          id?: string
          notes?: string | null
          project_id?: string | null
          source?: string
          starts_at?: string
          status?: string
          sync_key?: string
          title?: string
          timezone?: string
          tip_amount?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "appointments_artist_id_fkey"
            columns: ["artist_id"]
            isOneToOne: false
            referencedRelation: "artists"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "appointments_client_id_fkey"
            columns: ["client_id"]
            isOneToOne: false
            referencedRelation: "clients"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "appointments_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
        ]
      }
      artist_locale_settings: {
        Row: {
          active: boolean
          artist_id: string
          created_at: string
          id: string
          locale: Database["public"]["Enums"]["app_locale"]
          payment_instructions: string | null
          payment_methods: string[]
          updated_at: string
        }
        Insert: {
          active?: boolean
          artist_id: string
          created_at?: string
          id?: string
          locale: Database["public"]["Enums"]["app_locale"]
          payment_instructions?: string | null
          payment_methods?: string[]
          updated_at?: string
        }
        Update: {
          active?: boolean
          artist_id?: string
          created_at?: string
          id?: string
          locale?: Database["public"]["Enums"]["app_locale"]
          payment_instructions?: string | null
          payment_methods?: string[]
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "artist_locale_settings_artist_id_fkey"
            columns: ["artist_id"]
            isOneToOne: false
            referencedRelation: "artists"
            referencedColumns: ["id"]
          },
        ]
      }
      artist_preferences: {
        Row: {
          accepted_styles: string[]
          artist_id: string
          blocked_subjects: string[]
          created_at: string
          google_calendar_id: string | null
          minimum_budget: number | null
          onboarding_completed: boolean
          preferred_locale: Database["public"]["Enums"]["app_locale"]
          updated_at: string
        }
        Insert: {
          accepted_styles?: string[]
          artist_id: string
          blocked_subjects?: string[]
          created_at?: string
          google_calendar_id?: string | null
          minimum_budget?: number | null
          onboarding_completed?: boolean
          preferred_locale?: Database["public"]["Enums"]["app_locale"]
          updated_at?: string
        }
        Update: {
          accepted_styles?: string[]
          artist_id?: string
          blocked_subjects?: string[]
          created_at?: string
          google_calendar_id?: string | null
          minimum_budget?: number | null
          onboarding_completed?: boolean
          preferred_locale?: Database["public"]["Enums"]["app_locale"]
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "artist_preferences_artist_id_fkey"
            columns: ["artist_id"]
            isOneToOne: true
            referencedRelation: "artists"
            referencedColumns: ["id"]
          },
        ]
      }
      artists: {
        Row: {
          bio: string | null
          created_at: string
          display_name: string
          email: string
          id: string
          location: string | null
          slug: string
          timezone: string
          updated_at: string
        }
        Insert: {
          bio?: string | null
          created_at?: string
          display_name: string
          email: string
          id: string
          location?: string | null
          slug: string
          timezone?: string
          updated_at?: string
        }
        Update: {
          bio?: string | null
          created_at?: string
          display_name?: string
          email?: string
          id?: string
          location?: string | null
          slug?: string
          timezone?: string
          updated_at?: string
        }
        Relationships: []
      }
      audit_events: {
        Row: {
          action: string
          actor_id: string | null
          artist_id: string
          created_at: string
          entity_id: string
          entity_type: string
          id: number
          metadata: Json
        }
        Insert: {
          action: string
          actor_id?: string | null
          artist_id: string
          created_at?: string
          entity_id: string
          entity_type: string
          id?: never
          metadata?: Json
        }
        Update: {
          action?: string
          actor_id?: string | null
          artist_id?: string
          created_at?: string
          entity_id?: string
          entity_type?: string
          id?: never
          metadata?: Json
        }
        Relationships: [
          {
            foreignKeyName: "audit_events_actor_id_fkey"
            columns: ["actor_id"]
            isOneToOne: false
            referencedRelation: "artists"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "audit_events_artist_id_fkey"
            columns: ["artist_id"]
            isOneToOne: false
            referencedRelation: "artists"
            referencedColumns: ["id"]
          },
        ]
      }
      clients: {
        Row: {
          artist_id: string
          created_at: string
          email: string
          id: string
          name: string
          phone: string | null
          preferred_locale: Database["public"]["Enums"]["app_locale"]
          updated_at: string
        }
        Insert: {
          artist_id: string
          created_at?: string
          email: string
          id?: string
          name: string
          phone?: string | null
          preferred_locale?: Database["public"]["Enums"]["app_locale"]
          updated_at?: string
        }
        Update: {
          artist_id?: string
          created_at?: string
          email?: string
          id?: string
          name?: string
          phone?: string | null
          preferred_locale?: Database["public"]["Enums"]["app_locale"]
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "clients_artist_id_fkey"
            columns: ["artist_id"]
            isOneToOne: false
            referencedRelation: "artists"
            referencedColumns: ["id"]
          },
        ]
      }
      consent_documents: {
        Row: {
          artist_id: string
          client_locale: Database["public"]["Enums"]["app_locale"]
          content_snapshot: string
          created_at: string
          id: string
          project_id: string
          signature_name: string | null
          signed_at: string | null
          template_id: string
          template_version: number
        }
        Insert: {
          artist_id: string
          client_locale: Database["public"]["Enums"]["app_locale"]
          content_snapshot: string
          created_at?: string
          id?: string
          project_id: string
          signature_name?: string | null
          signed_at?: string | null
          template_id: string
          template_version: number
        }
        Update: {
          artist_id?: string
          client_locale?: Database["public"]["Enums"]["app_locale"]
          content_snapshot?: string
          created_at?: string
          id?: string
          project_id?: string
          signature_name?: string | null
          signed_at?: string | null
          template_id?: string
          template_version?: number
        }
        Relationships: [
          {
            foreignKeyName: "consent_documents_artist_id_fkey"
            columns: ["artist_id"]
            isOneToOne: false
            referencedRelation: "artists"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "consent_documents_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "consent_documents_template_id_fkey"
            columns: ["template_id"]
            isOneToOne: false
            referencedRelation: "consent_templates"
            referencedColumns: ["id"]
          },
        ]
      }
      consent_templates: {
        Row: {
          active: boolean
          approved_at: string | null
          artist_id: string
          body: string
          created_at: string
          id: string
          locale: Database["public"]["Enums"]["app_locale"]
          name: string
          updated_at: string
          version: number
        }
        Insert: {
          active?: boolean
          approved_at?: string | null
          artist_id: string
          body: string
          created_at?: string
          id?: string
          locale: Database["public"]["Enums"]["app_locale"]
          name: string
          updated_at?: string
          version?: number
        }
        Update: {
          active?: boolean
          approved_at?: string | null
          artist_id?: string
          body?: string
          created_at?: string
          id?: string
          locale?: Database["public"]["Enums"]["app_locale"]
          name?: string
          updated_at?: string
          version?: number
        }
        Relationships: [
          {
            foreignKeyName: "consent_templates_artist_id_fkey"
            columns: ["artist_id"]
            isOneToOne: false
            referencedRelation: "artists"
            referencedColumns: ["id"]
          },
        ]
      }
      copilot_runs: {
        Row: {
          client_locale: Database["public"]["Enums"]["app_locale"]
          completed_at: string | null
          created_at: string
          error_code: string | null
          id: string
          model: string
          result: Json | null
          status: string
          tattoo_request_id: string
        }
        Insert: {
          client_locale: Database["public"]["Enums"]["app_locale"]
          completed_at?: string | null
          created_at?: string
          error_code?: string | null
          id?: string
          model: string
          result?: Json | null
          status: string
          tattoo_request_id: string
        }
        Update: {
          client_locale?: Database["public"]["Enums"]["app_locale"]
          completed_at?: string | null
          created_at?: string
          error_code?: string | null
          id?: string
          model?: string
          result?: Json | null
          status?: string
          tattoo_request_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "copilot_runs_tattoo_request_id_fkey"
            columns: ["tattoo_request_id"]
            isOneToOne: false
            referencedRelation: "tattoo_requests"
            referencedColumns: ["id"]
          },
        ]
      }
      deposit_records: {
        Row: {
          artist_id: string
          confirmed_at: string | null
          confirmed_by: string | null
          created_at: string
          currency: string
          expected_amount: number
          id: string
          method: string | null
          note: string | null
          project_id: string
          quote_id: string | null
          received_amount: number
          received_at: string | null
          reference: string | null
          status: Database["public"]["Enums"]["deposit_status"]
          updated_at: string
        }
        Insert: {
          artist_id: string
          confirmed_at?: string | null
          confirmed_by?: string | null
          created_at?: string
          currency?: string
          expected_amount: number
          id?: string
          method?: string | null
          note?: string | null
          project_id: string
          quote_id?: string | null
          received_amount?: number
          received_at?: string | null
          reference?: string | null
          status?: Database["public"]["Enums"]["deposit_status"]
          updated_at?: string
        }
        Update: {
          artist_id?: string
          confirmed_at?: string | null
          confirmed_by?: string | null
          created_at?: string
          currency?: string
          expected_amount?: number
          id?: string
          method?: string | null
          note?: string | null
          project_id?: string
          quote_id?: string | null
          received_amount?: number
          received_at?: string | null
          reference?: string | null
          status?: Database["public"]["Enums"]["deposit_status"]
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "deposit_records_artist_id_fkey"
            columns: ["artist_id"]
            isOneToOne: false
            referencedRelation: "artists"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "deposit_records_confirmed_by_fkey"
            columns: ["confirmed_by"]
            isOneToOne: false
            referencedRelation: "artists"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "deposit_records_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "deposit_records_quote_id_fkey"
            columns: ["quote_id"]
            isOneToOne: false
            referencedRelation: "quotes"
            referencedColumns: ["id"]
          },
        ]
      }
      email_events: {
        Row: {
          artist_id: string
          client_locale: Database["public"]["Enums"]["app_locale"]
          created_at: string
          error_code: string | null
          id: string
          kind: string
          project_id: string | null
          provider_id: string | null
          status: string
          updated_at: string
        }
        Insert: {
          artist_id: string
          client_locale: Database["public"]["Enums"]["app_locale"]
          created_at?: string
          error_code?: string | null
          id?: string
          kind: string
          project_id?: string | null
          provider_id?: string | null
          status?: string
          updated_at?: string
        }
        Update: {
          artist_id?: string
          client_locale?: Database["public"]["Enums"]["app_locale"]
          created_at?: string
          error_code?: string | null
          id?: string
          kind?: string
          project_id?: string | null
          provider_id?: string | null
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "email_events_artist_id_fkey"
            columns: ["artist_id"]
            isOneToOne: false
            referencedRelation: "artists"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "email_events_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
        ]
      }
      expenses: {
        Row: {
          amount: number
          artist_id: string
          category: string
          created_at: string
          description: string
          expense_date: string
          id: string
          updated_at: string
        }
        Insert: {
          amount: number
          artist_id: string
          category: string
          created_at?: string
          description: string
          expense_date: string
          id?: string
          updated_at?: string
        }
        Update: {
          amount?: number
          artist_id?: string
          category?: string
          created_at?: string
          description?: string
          expense_date?: string
          id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "expenses_artist_id_fkey"
            columns: ["artist_id"]
            isOneToOne: false
            referencedRelation: "artists"
            referencedColumns: ["id"]
          },
        ]
      }
      files: {
        Row: {
          artist_id: string
          bucket: string
          byte_size: number
          created_at: string
          id: string
          kind: string
          mime_type: string
          project_id: string | null
          storage_path: string
          tattoo_request_id: string | null
        }
        Insert: {
          artist_id: string
          bucket?: string
          byte_size: number
          created_at?: string
          id?: string
          kind: string
          mime_type: string
          project_id?: string | null
          storage_path: string
          tattoo_request_id?: string | null
        }
        Update: {
          artist_id?: string
          bucket?: string
          byte_size?: number
          created_at?: string
          id?: string
          kind?: string
          mime_type?: string
          project_id?: string | null
          storage_path?: string
          tattoo_request_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "files_artist_id_fkey"
            columns: ["artist_id"]
            isOneToOne: false
            referencedRelation: "artists"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "files_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "files_tattoo_request_id_fkey"
            columns: ["tattoo_request_id"]
            isOneToOne: false
            referencedRelation: "tattoo_requests"
            referencedColumns: ["id"]
          },
        ]
      }
      localized_templates: {
        Row: {
          active: boolean
          artist_id: string
          body: string
          created_at: string
          id: string
          locale: Database["public"]["Enums"]["app_locale"]
          subject: string | null
          template_key: string
          updated_at: string
        }
        Insert: {
          active?: boolean
          artist_id: string
          body: string
          created_at?: string
          id?: string
          locale: Database["public"]["Enums"]["app_locale"]
          subject?: string | null
          template_key: string
          updated_at?: string
        }
        Update: {
          active?: boolean
          artist_id?: string
          body?: string
          created_at?: string
          id?: string
          locale?: Database["public"]["Enums"]["app_locale"]
          subject?: string | null
          template_key?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "localized_templates_artist_id_fkey"
            columns: ["artist_id"]
            isOneToOne: false
            referencedRelation: "artists"
            referencedColumns: ["id"]
          },
        ]
      }
      projects: {
        Row: {
          artist_id: string
          client_id: string
          created_at: string
          id: string
          internal_notes: string | null
          status: Database["public"]["Enums"]["request_status"]
          tattoo_request_id: string
          title: string
          updated_at: string
        }
        Insert: {
          artist_id: string
          client_id: string
          created_at?: string
          id?: string
          internal_notes?: string | null
          status?: Database["public"]["Enums"]["request_status"]
          tattoo_request_id: string
          title: string
          updated_at?: string
        }
        Update: {
          artist_id?: string
          client_id?: string
          created_at?: string
          id?: string
          internal_notes?: string | null
          status?: Database["public"]["Enums"]["request_status"]
          tattoo_request_id?: string
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "projects_artist_id_fkey"
            columns: ["artist_id"]
            isOneToOne: false
            referencedRelation: "artists"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "projects_client_id_fkey"
            columns: ["client_id"]
            isOneToOne: false
            referencedRelation: "clients"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "projects_tattoo_request_id_fkey"
            columns: ["tattoo_request_id"]
            isOneToOne: true
            referencedRelation: "tattoo_requests"
            referencedColumns: ["id"]
          },
        ]
      }
      quotes: {
        Row: {
          accepted_at: string | null
          artist_id: string
          client_locale: Database["public"]["Enums"]["app_locale"]
          created_at: string
          currency: string
          deposit_amount: number
          duration_minutes: number | null
          estimate_amount: number
          expires_at: string | null
          id: string
          payment_instructions_snapshot: string
          project_id: string
          proposed_slots: string[]
          selected_slot: string | null
          sent_at: string | null
          status: string
          updated_at: string
        }
        Insert: {
          accepted_at?: string | null
          artist_id: string
          client_locale: Database["public"]["Enums"]["app_locale"]
          created_at?: string
          currency?: string
          deposit_amount: number
          duration_minutes?: number | null
          estimate_amount: number
          expires_at?: string | null
          id?: string
          payment_instructions_snapshot: string
          project_id: string
          proposed_slots?: string[]
          selected_slot?: string | null
          sent_at?: string | null
          status?: string
          updated_at?: string
        }
        Update: {
          accepted_at?: string | null
          artist_id?: string
          client_locale?: Database["public"]["Enums"]["app_locale"]
          created_at?: string
          currency?: string
          deposit_amount?: number
          duration_minutes?: number | null
          estimate_amount?: number
          expires_at?: string | null
          id?: string
          payment_instructions_snapshot?: string
          project_id?: string
          proposed_slots?: string[]
          selected_slot?: string | null
          sent_at?: string | null
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "quotes_artist_id_fkey"
            columns: ["artist_id"]
            isOneToOne: false
            referencedRelation: "artists"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "quotes_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
        ]
      }
      subscriptions: {
        Row: {
          artist_id: string
          created_at: string
          current_period_end: string | null
          id: string
          status: Database["public"]["Enums"]["subscription_status"]
          stripe_customer_id: string | null
          stripe_subscription_id: string | null
          trial_ends_at: string | null
          updated_at: string
        }
        Insert: {
          artist_id: string
          created_at?: string
          current_period_end?: string | null
          id?: string
          status?: Database["public"]["Enums"]["subscription_status"]
          stripe_customer_id?: string | null
          stripe_subscription_id?: string | null
          trial_ends_at?: string | null
          updated_at?: string
        }
        Update: {
          artist_id?: string
          created_at?: string
          current_period_end?: string | null
          id?: string
          status?: Database["public"]["Enums"]["subscription_status"]
          stripe_customer_id?: string | null
          stripe_subscription_id?: string | null
          trial_ends_at?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "subscriptions_artist_id_fkey"
            columns: ["artist_id"]
            isOneToOne: true
            referencedRelation: "artists"
            referencedColumns: ["id"]
          },
        ]
      }
      tattoo_requests: {
        Row: {
          approximate_size: string
          artist_id: string
          client_id: string
          client_locale: Database["public"]["Enums"]["app_locale"]
          concept: string
          created_at: string
          id: string
          placement: string
          public_reference: string
          seen_at: string | null
          status: Database["public"]["Enums"]["request_status"]
          style: string
          updated_at: string
        }
        Insert: {
          approximate_size: string
          artist_id: string
          client_id: string
          client_locale: Database["public"]["Enums"]["app_locale"]
          concept: string
          created_at?: string
          id?: string
          placement: string
          public_reference: string
          seen_at?: string | null
          status?: Database["public"]["Enums"]["request_status"]
          style: string
          updated_at?: string
        }
        Update: {
          approximate_size?: string
          artist_id?: string
          client_id?: string
          client_locale?: Database["public"]["Enums"]["app_locale"]
          concept?: string
          created_at?: string
          id?: string
          placement?: string
          public_reference?: string
          seen_at?: string | null
          status?: Database["public"]["Enums"]["request_status"]
          style?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "tattoo_requests_artist_id_fkey"
            columns: ["artist_id"]
            isOneToOne: false
            referencedRelation: "artists"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "tattoo_requests_client_id_fkey"
            columns: ["client_id"]
            isOneToOne: false
            referencedRelation: "clients"
            referencedColumns: ["id"]
          },
        ]
      }
      webhook_events: {
        Row: {
          event_id: string
          event_type: string
          processed_at: string
          provider: string
        }
        Insert: {
          event_id: string
          event_type: string
          processed_at?: string
          provider: string
        }
        Update: {
          event_id?: string
          event_type?: string
          processed_at?: string
          provider?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      confirm_manual_deposit: {
        Args: {
          p_deposit_id: string
          p_method: string
          p_note?: string
          p_received_amount: number
          p_reference?: string
        }
        Returns: {
          artist_id: string
          confirmed_at: string | null
          confirmed_by: string | null
          created_at: string
          currency: string
          expected_amount: number
          id: string
          method: string | null
          note: string | null
          project_id: string
          quote_id: string | null
          received_amount: number
          received_at: string | null
          reference: string | null
          status: Database["public"]["Enums"]["deposit_status"]
          updated_at: string
        }
        SetofOptions: {
          from: "*"
          to: "deposit_records"
          isOneToOne: true
          isSetofReturn: false
        }
      }
    }
    Enums: {
      app_locale: "en-US" | "es-US"
      deposit_status: "pending" | "partial" | "paid" | "waived" | "refunded"
      request_status:
        | "new"
        | "needs_information"
        | "ready_for_review"
        | "quoted"
        | "awaiting_deposit"
        | "booked"
        | "completed"
        | "declined"
        | "canceled"
        | "archived"
      subscription_status: "trialing" | "active" | "past_due" | "canceled"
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
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never,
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
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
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
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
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
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never,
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
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never,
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
      app_locale: ["en-US", "es-US"],
      deposit_status: ["pending", "partial", "paid", "waived", "refunded"],
      request_status: [
        "new",
        "needs_information",
        "ready_for_review",
        "quoted",
        "awaiting_deposit",
        "booked",
        "completed",
        "declined",
        "canceled",
        "archived",
      ],
      subscription_status: ["trialing", "active", "past_due", "canceled"],
    },
  },
} as const
