import { CashuWallet, CashuMint } from '@cashu/cashu-ts';

export interface WalletConfig {
  mintUrl: string;
  unit?: string;
}

export class WalletManager {
  private static wallets: Map<string, CashuWallet> = new Map();
  private static mints: Map<string, CashuMint> = new Map();

  /**
   * Get or create a wallet for the specified mint URL
   */
  static async getWallet(mintUrl: string, unit: string = 'sat'): Promise<CashuWallet> {
    const walletKey = `${mintUrl}-${unit}`;
    
    if (this.wallets.has(walletKey)) {
      return this.wallets.get(walletKey)!;
    }

    try {
      // Get or create mint instance
      let mint = this.mints.get(mintUrl);
      if (!mint) {
        mint = new CashuMint(mintUrl);
        this.mints.set(mintUrl, mint);
      }

      // Create wallet instance
      const wallet = new CashuWallet(mint, { unit });
      this.wallets.set(walletKey, wallet);
      
      return wallet;
    } catch (error) {
      throw new Error(`Failed to initialize wallet for mint ${mintUrl}: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  /**
   * Get the default mint URL from environment or use a fallback
   */
  static getDefaultMintUrl(): string {
    return process.env.DEFAULT_MINT_URL || 'https://8333.space:3338';
  }

  /**
   * Clear all cached wallets and mints
   */
  static clearCache(): void {
    this.wallets.clear();
    this.mints.clear();
  }
}