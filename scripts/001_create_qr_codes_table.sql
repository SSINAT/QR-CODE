-- Create the qr_codes table to store generated QR code history
CREATE TABLE IF NOT EXISTS qr_codes (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(), -- Unique identifier for the QR code
    user_id UUID,                                  -- Optional: To link to a user if authentication is added later
    content TEXT NOT NULL,                         -- The URL or text encoded in the QR code
    type VARCHAR(50),                              -- e.g., 'website', 'image', 'email', 'wifi', 'template'
    generated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(), -- When the QR code was generated
    fg_color VARCHAR(7) DEFAULT '#000000',         -- Foreground color (e.g., '#000000')
    bg_color VARCHAR(7) DEFAULT '#FFFFFF',         -- Background color (e.g., '#FFFFFF')
    size INTEGER DEFAULT 200,                      -- Size in pixels
    error_correction_level VARCHAR(1) DEFAULT 'M', -- 'L', 'M', 'Q', 'H'
    label VARCHAR(255)                             -- Optional: A user-defined label for the QR code
);

-- Add an index for faster querying by user_id if authentication is planned
CREATE INDEX IF NOT EXISTS idx_qr_codes_user_id ON qr_codes (user_id);

-- Optional: Enable Row Level Security (RLS) if you plan to have user-specific data
-- ALTER TABLE qr_codes ENABLE ROW LEVEL SECURITY;

-- Optional: Create policies for RLS (e.g., users can only see their own QR codes)
-- For example, a policy to allow users to select their own QR codes:
-- CREATE POLICY "Users can view their own qr_codes." ON qr_codes
--   FOR SELECT USING (auth.uid() = user_id);

-- CREATE POLICY "Users can insert their own qr_codes." ON qr_codes
--   FOR INSERT WITH CHECK (auth.uid() = user_id);
