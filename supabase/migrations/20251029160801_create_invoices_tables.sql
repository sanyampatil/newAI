/*
  # Invoice Generator Database Schema

  1. New Tables
    - `invoices`
      - `id` (uuid, primary key) - Unique invoice identifier
      - `user_id` (uuid) - Reference to auth.users for RLS
      - `invoice_number` (text) - Invoice number (e.g., INV-0001)
      - `issue_date` (date) - Date invoice was issued
      - `due_date` (date) - Payment due date
      - `payment_terms` (text) - Payment terms (e.g., NET30)
      - `currency` (text) - Currency code (e.g., USD)
      - `logo_url` (text, nullable) - URL to uploaded logo
      - `business_name` (text) - Sender business name
      - `business_address` (text) - Sender address
      - `business_phone` (text, nullable) - Sender phone
      - `business_email` (text, nullable) - Sender email
      - `business_tax_id` (text, nullable) - Sender TAX ID
      - `client_name` (text) - Client/Business name
      - `client_address` (text) - Client address
      - `client_phone` (text, nullable) - Client phone
      - `client_email` (text, nullable) - Client email
      - `client_tax_id` (text, nullable) - Client TAX ID
      - `subtotal` (decimal) - Invoice subtotal
      - `tax_amount` (decimal) - Tax amount
      - `total` (decimal) - Total amount
      - `notes` (text, nullable) - Additional notes
      - `created_at` (timestamptz) - Creation timestamp
      - `updated_at` (timestamptz) - Last update timestamp
    
    - `invoice_items`
      - `id` (uuid, primary key) - Unique item identifier
      - `invoice_id` (uuid, foreign key) - Reference to invoices table
      - `description` (text) - Item description
      - `quantity` (decimal) - Item quantity
      - `unit_price` (decimal) - Price per unit
      - `amount` (decimal) - Total amount (quantity * unit_price)
      - `created_at` (timestamptz) - Creation timestamp

  2. Security
    - Enable RLS on all tables
    - Add policies for authenticated users to manage their own invoices
    - Users can only access their own invoice data
*/

-- Create invoices table
CREATE TABLE IF NOT EXISTS invoices (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE,
  invoice_number text NOT NULL,
  issue_date date NOT NULL DEFAULT CURRENT_DATE,
  due_date date NOT NULL,
  payment_terms text DEFAULT 'NET30',
  currency text DEFAULT 'USD',
  logo_url text,
  business_name text NOT NULL,
  business_address text NOT NULL,
  business_phone text,
  business_email text,
  business_tax_id text,
  client_name text NOT NULL,
  client_address text NOT NULL,
  client_phone text,
  client_email text,
  client_tax_id text,
  subtotal decimal(10,2) DEFAULT 0,
  tax_amount decimal(10,2) DEFAULT 0,
  total decimal(10,2) DEFAULT 0,
  notes text,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Create invoice_items table
CREATE TABLE IF NOT EXISTS invoice_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  invoice_id uuid REFERENCES invoices(id) ON DELETE CASCADE NOT NULL,
  description text NOT NULL,
  quantity decimal(10,2) NOT NULL DEFAULT 1,
  unit_price decimal(10,2) NOT NULL DEFAULT 0,
  amount decimal(10,2) NOT NULL DEFAULT 0,
  created_at timestamptz DEFAULT now()
);

-- Enable RLS
ALTER TABLE invoices ENABLE ROW LEVEL SECURITY;
ALTER TABLE invoice_items ENABLE ROW LEVEL SECURITY;

-- Policies for invoices table
CREATE POLICY "Users can view own invoices"
  ON invoices FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own invoices"
  ON invoices FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own invoices"
  ON invoices FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete own invoices"
  ON invoices FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);

-- Policies for invoice_items table
CREATE POLICY "Users can view own invoice items"
  ON invoice_items FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM invoices
      WHERE invoices.id = invoice_items.invoice_id
      AND invoices.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can insert own invoice items"
  ON invoice_items FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM invoices
      WHERE invoices.id = invoice_items.invoice_id
      AND invoices.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can update own invoice items"
  ON invoice_items FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM invoices
      WHERE invoices.id = invoice_items.invoice_id
      AND invoices.user_id = auth.uid()
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM invoices
      WHERE invoices.id = invoice_items.invoice_id
      AND invoices.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can delete own invoice items"
  ON invoice_items FOR DELETE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM invoices
      WHERE invoices.id = invoice_items.invoice_id
      AND invoices.user_id = auth.uid()
    )
  );

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_invoices_user_id ON invoices(user_id);
CREATE INDEX IF NOT EXISTS idx_invoices_created_at ON invoices(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_invoice_items_invoice_id ON invoice_items(invoice_id);