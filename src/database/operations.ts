import { getDatabase } from './connection.js';
import { Proof } from '@cashu/cashu-ts';

export interface StoredCashuProof extends Proof {
  db_id: number;
  created_at: string;
  mintUrl: string;
}

export class CashuProofStorage {
  private db = getDatabase();

  /**
   * Store multiple Cashu proofs in the database
   */
  storeProofs(proofs: Proof[], mintUrl: string): void {
    const insertStmt = this.db.prepare(`
      INSERT INTO cashu_proofs (amount, C, proof_id, secret, mint_url, dleq_s, dleq_e, dleq_r)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `);

    const insertMany = this.db.transaction((proofs: Proof[]) => {
      for (const proof of proofs) {
        insertStmt.run(
          proof.amount,
          proof.C,
          proof.id,
          proof.secret,
          mintUrl,
          proof.dleq?.s || null,
          proof.dleq?.e || null,
          proof.dleq?.r || null
        );
      }
    });

    insertMany(proofs);
  }

  /**
   * Retrieve all stored Cashu proofs, optionally filtered by mint URL
   */
  getAllProofs(mintUrl?: string): Proof[] {
    let query = `SELECT * FROM cashu_proofs`;
    const params: any[] = [];
    
    if (mintUrl) {
      query += ` WHERE mint_url = ?`;
      params.push(mintUrl);
    }
    
    query += ` ORDER BY created_at ASC`;
    
    const selectStmt = this.db.prepare(query);
    const rows = selectStmt.all(...params) as any[];
    
    return rows.map(row => ({
      amount: row.amount,
      secret: row.secret,
      C: row.C,
      id: row.proof_id,
      ...(row.dleq_s && row.dleq_e && row.dleq_r ? {
        dleq: {
          s: row.dleq_s,
          e: row.dleq_e,
          r: row.dleq_r
        }
      } : {})
    }));
  }

  /**
   * Delete specific proofs by their proof IDs and secrets, optionally filtered by mint URL
   */
  deleteProofs(proofsToDelete: Proof[], mintUrl?: string): void {
    let query = `DELETE FROM cashu_proofs WHERE proof_id = ? AND secret = ?`;
    
    if (mintUrl) {
      query += ` AND mint_url = ?`;
    }
    
    const deleteStmt = this.db.prepare(query);

    const deleteMany = this.db.transaction((proofs: Proof[]) => {
      for (const proof of proofs) {
        const params = [proof.id, proof.secret];
        if (mintUrl) {
          params.push(mintUrl);
        }
        deleteStmt.run(...params);
      }
    });

    deleteMany(proofsToDelete);
  }

  /**
   * Replace all proofs with new ones for a specific mint (used when sending tokens)
   */
  replaceAllProofs(newProofs: Proof[], mintUrl: string): void {
    const transaction = this.db.transaction(() => {
      // Clear all existing proofs for this mint
      this.db.prepare('DELETE FROM cashu_proofs WHERE mint_url = ?').run(mintUrl);
      
      // Insert new proofs
      if (newProofs.length > 0) {
        this.storeProofs(newProofs, mintUrl);
      }
    });

    transaction();
  }

  /**
   * Get total balance from all stored proofs, optionally filtered by mint URL
   */
  getTotalBalance(mintUrl?: string): number {
    let query = `SELECT SUM(amount) as total FROM cashu_proofs`;
    const params: any[] = [];
    
    if (mintUrl) {
      query += ` WHERE mint_url = ?`;
      params.push(mintUrl);
    }
    
    const result = this.db.prepare(query).get(...params) as { total: number | null };

    return result.total || 0;
  }

  /**
   * Clear all proofs from the database, optionally filtered by mint URL
   */
  clearAllProofs(mintUrl?: string): void {
    let query = 'DELETE FROM cashu_proofs';
    const params: any[] = [];
    
    if (mintUrl) {
      query += ' WHERE mint_url = ?';
      params.push(mintUrl);
    }
    
    this.db.prepare(query).run(...params);
  }
}

// Export a singleton instance
export const cashuStorage = new CashuProofStorage();