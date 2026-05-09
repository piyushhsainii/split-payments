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
      expense_splits: {
        Row: {
          amount: number
          amount_usdc: number
          created_at: string | null
          expense_id: string
          id: string
          is_settled: boolean
          percentage: number | null
          shares: number | null
          user_id: string
        }
        Insert: {
          amount: number
          amount_usdc: number
          created_at?: string | null
          expense_id: string
          id?: string
          is_settled?: boolean
          percentage?: number | null
          shares?: number | null
          user_id: string
        }
        Update: {
          amount?: number
          amount_usdc?: number
          created_at?: string | null
          expense_id?: string
          id?: string
          is_settled?: boolean
          percentage?: number | null
          shares?: number | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "expense_splits_expense_id_fkey"
            columns: ["expense_id"]
            isOneToOne: false
            referencedRelation: "expenses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "expense_splits_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      expenses: {
        Row: {
          amount: number
          amount_usd: number | null
          amount_usdc: number | null
          category: string | null
          created_at: string | null
          currency: string
          description: string
          fx_rate: number | null
          group_id: string
          id: string
          paid_by: string
          receipt_url: string | null
          split_type: Database["public"]["Enums"]["split_type"]
          status: Database["public"]["Enums"]["expense_status"]
          updated_at: string | null
        }
        Insert: {
          amount: number
          amount_usd?: number | null
          amount_usdc?: number | null
          category?: string | null
          created_at?: string | null
          currency?: string
          description: string
          fx_rate?: number | null
          group_id: string
          id?: string
          paid_by: string
          receipt_url?: string | null
          split_type?: Database["public"]["Enums"]["split_type"]
          status?: Database["public"]["Enums"]["expense_status"]
          updated_at?: string | null
        }
        Update: {
          amount?: number
          amount_usd?: number | null
          amount_usdc?: number | null
          category?: string | null
          created_at?: string | null
          currency?: string
          description?: string
          fx_rate?: number | null
          group_id?: string
          id?: string
          paid_by?: string
          receipt_url?: string | null
          split_type?: Database["public"]["Enums"]["split_type"]
          status?: Database["public"]["Enums"]["expense_status"]
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "expenses_group_id_fkey"
            columns: ["group_id"]
            isOneToOne: false
            referencedRelation: "groups"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "expenses_paid_by_fkey"
            columns: ["paid_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      group_members: {
        Row: {
          group_id: string
          id: string
          joined_at: string | null
          role: Database["public"]["Enums"]["member_role"]
          status: Database["public"]["Enums"]["member_status"]
          user_id: string
        }
        Insert: {
          group_id: string
          id?: string
          joined_at?: string | null
          role?: Database["public"]["Enums"]["member_role"]
          status?: Database["public"]["Enums"]["member_status"]
          user_id: string
        }
        Update: {
          group_id?: string
          id?: string
          joined_at?: string | null
          role?: Database["public"]["Enums"]["member_role"]
          status?: Database["public"]["Enums"]["member_status"]
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "group_members_group_id_fkey"
            columns: ["group_id"]
            isOneToOne: false
            referencedRelation: "groups"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "group_members_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      groups: {
        Row: {
          created_at: string | null
          created_by: string
          currency: string
          description: string | null
          id: string
          invite_code: string | null
          is_active: boolean | null
          name: string
          updated_at: string | null
        }
        Insert: {
          created_at?: string | null
          created_by: string
          currency?: string
          description?: string | null
          id?: string
          invite_code?: string | null
          is_active?: boolean | null
          name: string
          updated_at?: string | null
        }
        Update: {
          created_at?: string | null
          created_by?: string
          currency?: string
          description?: string | null
          id?: string
          invite_code?: string | null
          is_active?: boolean | null
          name?: string
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "groups_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          avatar_url: string | null
          created_at: string | null
          dodo_customer_id: string | null
          email: string
          full_name: string | null
          id: string
          solana_wallet: string | null
          updated_at: string | null
        }
        Insert: {
          avatar_url?: string | null
          created_at?: string | null
          dodo_customer_id?: string | null
          email: string
          full_name?: string | null
          id: string
          solana_wallet?: string | null
          updated_at?: string | null
        }
        Update: {
          avatar_url?: string | null
          created_at?: string | null
          dodo_customer_id?: string | null
          email?: string
          full_name?: string | null
          id?: string
          solana_wallet?: string | null
          updated_at?: string | null
        }
        Relationships: []
      }
      settlements: {
        Row: {
          amount_paid_usdc: number | null
          amount_usdc: number
          created_at: string | null
          dodo_checkout_url: string | null
          dodo_payment_id: string | null
          dodo_payout_id: string | null
          from_user: string
          group_id: string
          id: string
          idempotency_key: string | null
          method: Database["public"]["Enums"]["settlement_method"] | null
          note: string | null
          solana_confirmed_at: string | null
          solana_tx_hash: string | null
          status: Database["public"]["Enums"]["settlement_status"]
          to_user: string
          updated_at: string | null
        }
        Insert: {
          amount_paid_usdc?: number | null
          amount_usdc: number
          created_at?: string | null
          dodo_checkout_url?: string | null
          dodo_payment_id?: string | null
          dodo_payout_id?: string | null
          from_user: string
          group_id: string
          id?: string
          idempotency_key?: string | null
          method?: Database["public"]["Enums"]["settlement_method"] | null
          note?: string | null
          solana_confirmed_at?: string | null
          solana_tx_hash?: string | null
          status?: Database["public"]["Enums"]["settlement_status"]
          to_user: string
          updated_at?: string | null
        }
        Update: {
          amount_paid_usdc?: number | null
          amount_usdc?: number
          created_at?: string | null
          dodo_checkout_url?: string | null
          dodo_payment_id?: string | null
          dodo_payout_id?: string | null
          from_user?: string
          group_id?: string
          id?: string
          idempotency_key?: string | null
          method?: Database["public"]["Enums"]["settlement_method"] | null
          note?: string | null
          solana_confirmed_at?: string | null
          solana_tx_hash?: string | null
          status?: Database["public"]["Enums"]["settlement_status"]
          to_user?: string
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "settlements_from_user_fkey"
            columns: ["from_user"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "settlements_group_id_fkey"
            columns: ["group_id"]
            isOneToOne: false
            referencedRelation: "groups"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "settlements_to_user_fkey"
            columns: ["to_user"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      webhook_events: {
        Row: {
          event_type: string
          id: string
          payload: Json
          processed_at: string | null
        }
        Insert: {
          event_type: string
          id: string
          payload: Json
          processed_at?: string | null
        }
        Update: {
          event_type?: string
          id?: string
          payload?: Json
          processed_at?: string | null
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      get_group_balances: {
        Args: { p_group_id: string }
        Returns: {
          email: string
          full_name: string
          net_usdc: number
          solana_wallet: string
          user_id: string
        }[]
      }
      mark_splits_settled: {
        Args: { p_settlement_id: string }
        Returns: undefined
      }
      simplify_debts: {
        Args: { p_group_id: string }
        Returns: {
          amount_usdc: number
          from_name: string
          from_user: string
          to_name: string
          to_user: string
        }[]
      }
    }
    Enums: {
      expense_status: "active" | "deleted"
      member_role: "admin" | "member"
      member_status: "active" | "removed"
      settlement_method: "dodo_checkout" | "solana_direct" | "dodo_payout"
      settlement_status:
        | "pending"
        | "processing"
        | "completed"
        | "failed"
        | "partial"
        | "cancelled"
      split_type: "equal" | "exact" | "percentage" | "shares"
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
      expense_status: ["active", "deleted"],
      member_role: ["admin", "member"],
      member_status: ["active", "removed"],
      settlement_method: ["dodo_checkout", "solana_direct", "dodo_payout"],
      settlement_status: [
        "pending",
        "processing",
        "completed",
        "failed",
        "partial",
        "cancelled",
      ],
      split_type: ["equal", "exact", "percentage", "shares"],
    },
  },
} as const
