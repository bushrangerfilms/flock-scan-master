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
    PostgrestVersion: "13.0.5"
  }
  public: {
    Tables: {
      aims_business_status: {
        Row: {
          business_id: string
          created_at: string
          global_action_code: string | null
          id: string
          individual_action_code: string
          invocation_date: string
          last_updated: string
          species_id: number
          updated_at: string
        }
        Insert: {
          business_id: string
          created_at?: string
          global_action_code?: string | null
          id?: string
          individual_action_code: string
          invocation_date: string
          last_updated?: string
          species_id: number
          updated_at?: string
        }
        Update: {
          business_id?: string
          created_at?: string
          global_action_code?: string | null
          id?: string
          individual_action_code?: string
          invocation_date?: string
          last_updated?: string
          species_id?: number
          updated_at?: string
        }
        Relationships: []
      }
      aims_error_codes: {
        Row: {
          category: string
          code: string
          created_at: string
          description: string
          suggested_action: string | null
        }
        Insert: {
          category: string
          code: string
          created_at?: string
          description: string
          suggested_action?: string | null
        }
        Update: {
          category?: string
          code?: string
          created_at?: string
          description?: string
          suggested_action?: string | null
        }
        Relationships: []
      }
      aims_global_blocks: {
        Row: {
          agent_indicator: boolean
          county_letter: string
          created_at: string
          dealer_indicator: boolean
          ded_from: string
          ded_to: string
          global_status_ind: string
          id: string
          species_id: number
          updated_at: string
        }
        Insert: {
          agent_indicator?: boolean
          county_letter: string
          created_at?: string
          dealer_indicator?: boolean
          ded_from: string
          ded_to: string
          global_status_ind: string
          id?: string
          species_id: number
          updated_at?: string
        }
        Update: {
          agent_indicator?: boolean
          county_letter?: string
          created_at?: string
          dealer_indicator?: boolean
          ded_from?: string
          ded_to?: string
          global_status_ind?: string
          id?: string
          species_id?: number
          updated_at?: string
        }
        Relationships: []
      }
      aims_irregularity_codes: {
        Row: {
          code: string
          created_at: string
          description: string
          parameter_type: string | null
          species_id: number
          suggested_action: string | null
        }
        Insert: {
          code: string
          created_at?: string
          description: string
          parameter_type?: string | null
          species_id: number
          suggested_action?: string | null
        }
        Update: {
          code?: string
          created_at?: string
          description?: string
          parameter_type?: string | null
          species_id?: number
          suggested_action?: string | null
        }
        Relationships: []
      }
      aims_movement_references: {
        Row: {
          created_at: string
          id: string
          inward_movement_ref_id: string | null
          lot_id: string
          movement_animal_ids: Json | null
          onward_movement_ref_id: string | null
          software_id: string | null
          species_id: number
          updated_at: string
        }
        Insert: {
          created_at?: string
          id?: string
          inward_movement_ref_id?: string | null
          lot_id: string
          movement_animal_ids?: Json | null
          onward_movement_ref_id?: string | null
          software_id?: string | null
          species_id: number
          updated_at?: string
        }
        Update: {
          created_at?: string
          id?: string
          inward_movement_ref_id?: string | null
          lot_id?: string
          movement_animal_ids?: Json | null
          onward_movement_ref_id?: string | null
          software_id?: string | null
          species_id?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "aims_movement_references_lot_id_fkey"
            columns: ["lot_id"]
            isOneToOne: true
            referencedRelation: "auction_lots"
            referencedColumns: ["id"]
          },
        ]
      }
      aims_offline_queue: {
        Row: {
          created_at: string
          error_message: string | null
          id: string
          last_retry_at: string | null
          request_payload: Json
          retry_count: number
          species_id: number
          status: string
          transaction_type: string
          updated_at: string
        }
        Insert: {
          created_at?: string
          error_message?: string | null
          id?: string
          last_retry_at?: string | null
          request_payload: Json
          retry_count?: number
          species_id: number
          status?: string
          transaction_type: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          error_message?: string | null
          id?: string
          last_retry_at?: string | null
          request_payload?: Json
          retry_count?: number
          species_id?: number
          status?: string
          transaction_type?: string
          updated_at?: string
        }
        Relationships: []
      }
      aims_submissions: {
        Row: {
          api_error: string | null
          api_request_payload: Json | null
          api_response: Json | null
          auction_id: string
          created_at: string | null
          id: string
          inward_movement_ref_id: string | null
          irregularities: Json | null
          offline_processed: boolean | null
          onward_movement_ref_id: string | null
          species_id: number | null
          submission_date: string
          submission_status: string
          transaction_type: string | null
          updated_at: string | null
        }
        Insert: {
          api_error?: string | null
          api_request_payload?: Json | null
          api_response?: Json | null
          auction_id: string
          created_at?: string | null
          id?: string
          inward_movement_ref_id?: string | null
          irregularities?: Json | null
          offline_processed?: boolean | null
          onward_movement_ref_id?: string | null
          species_id?: number | null
          submission_date: string
          submission_status?: string
          transaction_type?: string | null
          updated_at?: string | null
        }
        Update: {
          api_error?: string | null
          api_request_payload?: Json | null
          api_response?: Json | null
          auction_id?: string
          created_at?: string | null
          id?: string
          inward_movement_ref_id?: string | null
          irregularities?: Json | null
          offline_processed?: boolean | null
          onward_movement_ref_id?: string | null
          species_id?: number | null
          submission_date?: string
          submission_status?: string
          transaction_type?: string | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "aims_submissions_auction_id_fkey"
            columns: ["auction_id"]
            isOneToOne: false
            referencedRelation: "auctions"
            referencedColumns: ["id"]
          },
        ]
      }
      auction_lots: {
        Row: {
          auction_date: string
          auction_id: string | null
          average_weight: string | null
          blue_card_photo_url: string | null
          blue_card_tag_number: string | null
          buyer_commission_amount: number | null
          buyer_id: string | null
          buyer_name: string | null
          buyer_payment_status: string | null
          buyer_statement_id: string | null
          created_at: string | null
          dispatch_docket_photo_url: string | null
          dispatch_number: string | null
          herd_number: string | null
          id: string
          lot_number: string
          sale_status: string | null
          seller_commission_amount: number | null
          seller_id: string | null
          seller_name: string
          seller_payment_status: string | null
          sold_price: number | null
          stock_type: string
          stock_type_code: string | null
          total_count: number
          updated_at: string | null
        }
        Insert: {
          auction_date?: string
          auction_id?: string | null
          average_weight?: string | null
          blue_card_photo_url?: string | null
          blue_card_tag_number?: string | null
          buyer_commission_amount?: number | null
          buyer_id?: string | null
          buyer_name?: string | null
          buyer_payment_status?: string | null
          buyer_statement_id?: string | null
          created_at?: string | null
          dispatch_docket_photo_url?: string | null
          dispatch_number?: string | null
          herd_number?: string | null
          id?: string
          lot_number: string
          sale_status?: string | null
          seller_commission_amount?: number | null
          seller_id?: string | null
          seller_name: string
          seller_payment_status?: string | null
          sold_price?: number | null
          stock_type: string
          stock_type_code?: string | null
          total_count: number
          updated_at?: string | null
        }
        Update: {
          auction_date?: string
          auction_id?: string | null
          average_weight?: string | null
          blue_card_photo_url?: string | null
          blue_card_tag_number?: string | null
          buyer_commission_amount?: number | null
          buyer_id?: string | null
          buyer_name?: string | null
          buyer_payment_status?: string | null
          buyer_statement_id?: string | null
          created_at?: string | null
          dispatch_docket_photo_url?: string | null
          dispatch_number?: string | null
          herd_number?: string | null
          id?: string
          lot_number?: string
          sale_status?: string | null
          seller_commission_amount?: number | null
          seller_id?: string | null
          seller_name?: string
          seller_payment_status?: string | null
          sold_price?: number | null
          stock_type?: string
          stock_type_code?: string | null
          total_count?: number
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "auction_lots_auction_id_fkey"
            columns: ["auction_id"]
            isOneToOne: false
            referencedRelation: "auctions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "auction_lots_buyer_id_fkey"
            columns: ["buyer_id"]
            isOneToOne: false
            referencedRelation: "customers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "auction_lots_buyer_statement_id_fkey"
            columns: ["buyer_statement_id"]
            isOneToOne: false
            referencedRelation: "buyer_statements"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "auction_lots_seller_id_fkey"
            columns: ["seller_id"]
            isOneToOne: false
            referencedRelation: "customers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "fk_stock_type_code"
            columns: ["stock_type_code"]
            isOneToOne: false
            referencedRelation: "commission_rates"
            referencedColumns: ["stock_type_code"]
          },
        ]
      }
      auctions: {
        Row: {
          auction_date: string
          auction_name: string
          created_at: string | null
          id: string
          location: string | null
          status: string
          updated_at: string | null
        }
        Insert: {
          auction_date?: string
          auction_name: string
          created_at?: string | null
          id?: string
          location?: string | null
          status?: string
          updated_at?: string | null
        }
        Update: {
          auction_date?: string
          auction_name?: string
          created_at?: string | null
          id?: string
          location?: string | null
          status?: string
          updated_at?: string | null
        }
        Relationships: []
      }
      buyer_notifications: {
        Row: {
          auction_id: string
          created_at: string | null
          customer_id: string
          delivery_method: string
          id: string
          lot_id: string
          message: string
          notification_type: string
          read_at: string | null
          responded_at: string | null
          response: string | null
          sent_at: string | null
          status: string
          title: string
        }
        Insert: {
          auction_id: string
          created_at?: string | null
          customer_id: string
          delivery_method: string
          id?: string
          lot_id: string
          message: string
          notification_type: string
          read_at?: string | null
          responded_at?: string | null
          response?: string | null
          sent_at?: string | null
          status?: string
          title: string
        }
        Update: {
          auction_id?: string
          created_at?: string | null
          customer_id?: string
          delivery_method?: string
          id?: string
          lot_id?: string
          message?: string
          notification_type?: string
          read_at?: string | null
          responded_at?: string | null
          response?: string | null
          sent_at?: string | null
          status?: string
          title?: string
        }
        Relationships: [
          {
            foreignKeyName: "buyer_notifications_auction_id_fkey"
            columns: ["auction_id"]
            isOneToOne: false
            referencedRelation: "auctions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "buyer_notifications_customer_id_fkey"
            columns: ["customer_id"]
            isOneToOne: false
            referencedRelation: "customers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "buyer_notifications_lot_id_fkey"
            columns: ["lot_id"]
            isOneToOne: false
            referencedRelation: "auction_lots"
            referencedColumns: ["id"]
          },
        ]
      }
      buyer_statements: {
        Row: {
          auction_id: string
          created_at: string | null
          customer_id: string
          generated_at: string | null
          id: string
          lot_ids: string[]
          paid_at: string | null
          payment_status: string
          statement_number: string
          stripe_checkout_session_id: string | null
          stripe_payment_intent_id: string | null
          total_amount: number
          total_buyer_commission: number
          total_lots_price: number
          updated_at: string | null
        }
        Insert: {
          auction_id: string
          created_at?: string | null
          customer_id: string
          generated_at?: string | null
          id?: string
          lot_ids: string[]
          paid_at?: string | null
          payment_status?: string
          statement_number: string
          stripe_checkout_session_id?: string | null
          stripe_payment_intent_id?: string | null
          total_amount: number
          total_buyer_commission: number
          total_lots_price: number
          updated_at?: string | null
        }
        Update: {
          auction_id?: string
          created_at?: string | null
          customer_id?: string
          generated_at?: string | null
          id?: string
          lot_ids?: string[]
          paid_at?: string | null
          payment_status?: string
          statement_number?: string
          stripe_checkout_session_id?: string | null
          stripe_payment_intent_id?: string | null
          total_amount?: number
          total_buyer_commission?: number
          total_lots_price?: number
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "buyer_statements_auction_id_fkey"
            columns: ["auction_id"]
            isOneToOne: false
            referencedRelation: "auctions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "buyer_statements_customer_id_fkey"
            columns: ["customer_id"]
            isOneToOne: false
            referencedRelation: "customers"
            referencedColumns: ["id"]
          },
        ]
      }
      commission_rates: {
        Row: {
          buyer_commission_amount: number
          buyer_commission_type: string
          created_at: string | null
          id: string
          seller_commission_amount: number
          seller_commission_type: string
          stock_type_code: string
          stock_type_name: string
          updated_at: string | null
        }
        Insert: {
          buyer_commission_amount: number
          buyer_commission_type: string
          created_at?: string | null
          id?: string
          seller_commission_amount: number
          seller_commission_type: string
          stock_type_code: string
          stock_type_name: string
          updated_at?: string | null
        }
        Update: {
          buyer_commission_amount?: number
          buyer_commission_type?: string
          created_at?: string | null
          id?: string
          seller_commission_amount?: number
          seller_commission_type?: string
          stock_type_code?: string
          stock_type_name?: string
          updated_at?: string | null
        }
        Relationships: []
      }
      customers: {
        Row: {
          account_status: string
          address: string | null
          address_line1: string | null
          address_line2: string | null
          aims_approved_cattle: boolean | null
          aims_approved_sheep: boolean | null
          bank_account_name: string | null
          business_name: string
          contact_name: string | null
          county: string | null
          created_at: string | null
          customer_type: string
          dept_of_agr_verified: boolean | null
          eircode: string | null
          email: string | null
          flock_number: string | null
          herd_number: string | null
          iban: string | null
          id: string
          ifa_eu_fund_contributor: boolean | null
          notes: string | null
          notification_method: string | null
          phone: string | null
          pic_number: string | null
          preferred_payment_method: string | null
          stripe_customer_id: string | null
          stripe_enabled: boolean | null
          town: string | null
          updated_at: string | null
          vat_registered: boolean | null
        }
        Insert: {
          account_status?: string
          address?: string | null
          address_line1?: string | null
          address_line2?: string | null
          aims_approved_cattle?: boolean | null
          aims_approved_sheep?: boolean | null
          bank_account_name?: string | null
          business_name: string
          contact_name?: string | null
          county?: string | null
          created_at?: string | null
          customer_type: string
          dept_of_agr_verified?: boolean | null
          eircode?: string | null
          email?: string | null
          flock_number?: string | null
          herd_number?: string | null
          iban?: string | null
          id?: string
          ifa_eu_fund_contributor?: boolean | null
          notes?: string | null
          notification_method?: string | null
          phone?: string | null
          pic_number?: string | null
          preferred_payment_method?: string | null
          stripe_customer_id?: string | null
          stripe_enabled?: boolean | null
          town?: string | null
          updated_at?: string | null
          vat_registered?: boolean | null
        }
        Update: {
          account_status?: string
          address?: string | null
          address_line1?: string | null
          address_line2?: string | null
          aims_approved_cattle?: boolean | null
          aims_approved_sheep?: boolean | null
          bank_account_name?: string | null
          business_name?: string
          contact_name?: string | null
          county?: string | null
          created_at?: string | null
          customer_type?: string
          dept_of_agr_verified?: boolean | null
          eircode?: string | null
          email?: string | null
          flock_number?: string | null
          herd_number?: string | null
          iban?: string | null
          id?: string
          ifa_eu_fund_contributor?: boolean | null
          notes?: string | null
          notification_method?: string | null
          phone?: string | null
          pic_number?: string | null
          preferred_payment_method?: string | null
          stripe_customer_id?: string | null
          stripe_enabled?: boolean | null
          town?: string | null
          updated_at?: string | null
          vat_registered?: boolean | null
        }
        Relationships: []
      }
      otp_codes: {
        Row: {
          code: string
          created_at: string | null
          email: string
          expires_at: string
          id: string
          verified: boolean | null
        }
        Insert: {
          code: string
          created_at?: string | null
          email: string
          expires_at: string
          id?: string
          verified?: boolean | null
        }
        Update: {
          code?: string
          created_at?: string | null
          email?: string
          expires_at?: string
          id?: string
          verified?: boolean | null
        }
        Relationships: []
      }
      pass_out_cards: {
        Row: {
          auction_id: string
          card_status: string
          customer_id: string
          generated_at: string | null
          id: string
          lot_ids: string[]
          total_amount_paid: number
          used_at: string | null
        }
        Insert: {
          auction_id: string
          card_status?: string
          customer_id: string
          generated_at?: string | null
          id?: string
          lot_ids: string[]
          total_amount_paid: number
          used_at?: string | null
        }
        Update: {
          auction_id?: string
          card_status?: string
          customer_id?: string
          generated_at?: string | null
          id?: string
          lot_ids?: string[]
          total_amount_paid?: number
          used_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "pass_out_cards_auction_id_fkey"
            columns: ["auction_id"]
            isOneToOne: false
            referencedRelation: "auctions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "pass_out_cards_customer_id_fkey"
            columns: ["customer_id"]
            isOneToOne: false
            referencedRelation: "customers"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          created_at: string
          email: string
          full_name: string | null
          id: string
          updated_at: string
        }
        Insert: {
          created_at?: string
          email: string
          full_name?: string | null
          id: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          email?: string
          full_name?: string | null
          id?: string
          updated_at?: string
        }
        Relationships: []
      }
      project_documentation: {
        Row: {
          category: string
          content: string
          created_at: string
          created_by: string | null
          id: string
          metadata: Json | null
          related_feature: string | null
          status: string
          title: string
          updated_at: string
          version: string
        }
        Insert: {
          category: string
          content: string
          created_at?: string
          created_by?: string | null
          id?: string
          metadata?: Json | null
          related_feature?: string | null
          status?: string
          title: string
          updated_at?: string
          version?: string
        }
        Update: {
          category?: string
          content?: string
          created_at?: string
          created_by?: string | null
          id?: string
          metadata?: Json | null
          related_feature?: string | null
          status?: string
          title?: string
          updated_at?: string
          version?: string
        }
        Relationships: []
      }
      scanned_tags: {
        Row: {
          eid_number: string
          id: string
          lot_id: string
          scan_method: string
          scanned_at: string | null
        }
        Insert: {
          eid_number: string
          id?: string
          lot_id: string
          scan_method: string
          scanned_at?: string | null
        }
        Update: {
          eid_number?: string
          id?: string
          lot_id?: string
          scan_method?: string
          scanned_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "scanned_tags_lot_id_fkey"
            columns: ["lot_id"]
            isOneToOne: false
            referencedRelation: "auction_lots"
            referencedColumns: ["id"]
          },
        ]
      }
      transactions: {
        Row: {
          amount: number
          auction_id: string
          created_at: string | null
          customer_id: string
          id: string
          lot_id: string | null
          notes: string | null
          payment_method: string | null
          payment_status: string
          stripe_charge_id: string | null
          stripe_payment_intent_id: string | null
          transaction_type: string
          updated_at: string | null
        }
        Insert: {
          amount: number
          auction_id: string
          created_at?: string | null
          customer_id: string
          id?: string
          lot_id?: string | null
          notes?: string | null
          payment_method?: string | null
          payment_status?: string
          stripe_charge_id?: string | null
          stripe_payment_intent_id?: string | null
          transaction_type: string
          updated_at?: string | null
        }
        Update: {
          amount?: number
          auction_id?: string
          created_at?: string | null
          customer_id?: string
          id?: string
          lot_id?: string | null
          notes?: string | null
          payment_method?: string | null
          payment_status?: string
          stripe_charge_id?: string | null
          stripe_payment_intent_id?: string | null
          transaction_type?: string
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "transactions_auction_id_fkey"
            columns: ["auction_id"]
            isOneToOne: false
            referencedRelation: "auctions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "transactions_customer_id_fkey"
            columns: ["customer_id"]
            isOneToOne: false
            referencedRelation: "customers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "transactions_lot_id_fkey"
            columns: ["lot_id"]
            isOneToOne: false
            referencedRelation: "auction_lots"
            referencedColumns: ["id"]
          },
        ]
      }
      user_roles: {
        Row: {
          created_at: string
          id: string
          role: Database["public"]["Enums"]["app_role"]
          updated_at: string
          user_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      get_full_address: {
        Args: {
          _address_line1: string
          _address_line2: string
          _county: string
          _eircode: string
          _town: string
        }
        Returns: string
      }
      get_user_role: {
        Args: { _user_id: string }
        Returns: Database["public"]["Enums"]["app_role"]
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
      app_role: "admin" | "scanner_operator" | "clerk" | "intake_operator"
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
      app_role: ["admin", "scanner_operator", "clerk", "intake_operator"],
    },
  },
} as const
