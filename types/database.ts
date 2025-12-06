export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string
          phone_number: string | null
          email: string
          first_purchase_date: string | null
          created_at: string
          role: 'customer' | 'business'
        }
        Insert: {
          id: string
          phone_number?: string | null
          email: string
          first_purchase_date?: string | null
          created_at?: string
          role?: 'customer' | 'business'
        }
        Update: {
          id?: string
          phone_number?: string | null
          email?: string
          first_purchase_date?: string | null
          created_at?: string
          role?: 'customer' | 'business'
        }
      }
      transactions: {
        Row: {
          id: string
          user_id: string
          amount: number
          item_details: Json
          timestamp: string
          created_at: string
        }
        Insert: {
          id?: string
          user_id: string
          amount: number
          item_details: Json
          timestamp?: string
          created_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          amount?: number
          item_details?: Json
          timestamp?: string
          created_at?: string
        }
      }
      rewards: {
        Row: {
          id: string
          user_id: string
          reward_type: string
          value: string
          description: string
          expiration_date: string
          is_redeemed: boolean
          created_at: string
        }
        Insert: {
          id?: string
          user_id: string
          reward_type: string
          value: string
          description: string
          expiration_date: string
          is_redeemed?: boolean
          created_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          reward_type?: string
          value?: string
          description?: string
          expiration_date?: string
          is_redeemed?: boolean
          created_at?: string
        }
      }
      demand_data: {
        Row: {
          id: string
          product_sku: string
          purchase_count: number
          last_purchase_date: string
          demand_score: number
          updated_at: string
        }
        Insert: {
          id?: string
          product_sku: string
          purchase_count?: number
          last_purchase_date: string
          demand_score?: number
          updated_at?: string
        }
        Update: {
          id?: string
          product_sku?: string
          purchase_count?: number
          last_purchase_date?: string
          demand_score?: number
          updated_at?: string
        }
      }
      marketing_assets: {
        Row: {
          id: string
          title: string
          image_url: string
          prompt_used: string
          generated_at: string
        }
        Insert: {
          id?: string
          title: string
          image_url: string
          prompt_used: string
          generated_at?: string
        }
        Update: {
          id?: string
          title?: string
          image_url?: string
          prompt_used?: string
          generated_at?: string
        }
      }
    }
  }
}
