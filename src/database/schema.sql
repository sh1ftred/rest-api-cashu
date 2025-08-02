-- Cashu Proofs table
CREATE TABLE IF NOT EXISTS cashu_proofs (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    amount INTEGER NOT NULL,
    C TEXT NOT NULL,
    proof_id TEXT NOT NULL,
    secret TEXT NOT NULL,
    mint_url TEXT NOT NULL,
    dleq_s TEXT,
    dleq_e TEXT,
    dleq_r TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Index for faster lookups
CREATE INDEX IF NOT EXISTS idx_cashu_proofs_amount ON cashu_proofs(amount);
CREATE INDEX IF NOT EXISTS idx_cashu_proofs_proof_id ON cashu_proofs(proof_id);
CREATE INDEX IF NOT EXISTS idx_cashu_proofs_mint_url ON cashu_proofs(mint_url);