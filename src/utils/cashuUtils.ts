import { CashuWallet, Proof } from '@cashu/cashu-ts';
import { cashuStorage } from '../database/operations.js';

/**
 * Import a Cashu token and add the proofs to storage
 */
export async function importToken(
  wallet: CashuWallet,
  tokenToImport: string,
  mintUrl: string,
  onBalanceUpdate?: (newBalance: number) => void
): Promise<{
  success: boolean;
  message: string;
  importedAmount?: number;
}> {
  if (!wallet || !tokenToImport.trim() || !mintUrl.trim()) {
    return {
      success: false,
      message: 'Invalid wallet, token, or mint URL'
    };
  }

  try {
    console.log("BEFORE RECEIVE")
    console.log(wallet.mint)
    console.log(wallet.unit)
    const result = await wallet.receive(tokenToImport);
    console.log("AFTER RECEIVE")
    const proofs = Array.isArray(result) ? result : [];

    if (!proofs || proofs.length === 0) {
      return {
        success: false,
        message: 'Invalid token format. Please check and try again.'
      };
    }

    const existingProofs = cashuStorage.getAllProofs(mintUrl);
    cashuStorage.storeProofs(proofs, mintUrl);

    const importedAmount = proofs.reduce((total: number, proof: any) => total + proof.amount, 0);

    // Update balance if callback provided
    if (onBalanceUpdate) {
      const currentBalance = existingProofs.reduce((total: number, proof: Proof) => total + proof.amount, 0);
      onBalanceUpdate(currentBalance + importedAmount);
    }

    return {
      success: true,
      message: `Successfully imported ${importedAmount} sats!`,
      importedAmount
    };

  } catch (err) {
    console.log(err)
    const error = err as Error;
    let errorMessage = 'Failed to import token. Please try again.';
    
    if (error?.message?.includes('already spent') ||
        error?.message?.includes('Token already spent')) {
      errorMessage = 'This token has already been spent.';
    } else if (error?.message) {
      errorMessage = error.message;
    }

    return {
      success: false,
      message: errorMessage
    };
  }
}

/**
 * Generate a send token for a specified amount
 */
export async function generateSendToken(
  wallet: CashuWallet,
  sendAmount: number,
  balance: number,
  mintUrl: string,
  onBalanceUpdate?: (newBalance: number) => void
): Promise<{
  success: boolean;
  message: string;
  token?: string;
}> {
  if (!wallet) {
    return {
      success: false,
      message: 'Wallet not initialized'
    };
  }

  try {
    if (isNaN(sendAmount) || sendAmount <= 0) {
      return {
        success: false,
        message: 'Please enter a valid amount'
      };
    }

    if (sendAmount > balance) {
      return {
        success: false,
        message: 'Amount exceeds available balance'
      };
    }

    const existingProofs = cashuStorage.getAllProofs(mintUrl);

    if (!existingProofs || existingProofs.length === 0) {
      return {
        success: false,
        message: 'No tokens available to send'
      };
    }

    const sendResult = await wallet.send(sendAmount, existingProofs);
    const { send, keep } = sendResult;

    if (!send || send.length === 0) {
      return {
        success: false,
        message: 'Failed to generate token'
      };
    }

    // Update stored proofs with the remaining ones
    cashuStorage.replaceAllProofs(keep, mintUrl);

    // Update balance if callback provided
    if (onBalanceUpdate) {
      onBalanceUpdate(balance - sendAmount);
    }

    // Create the token string
    const tokenObj = {
      token: [{ mint: mintUrl, proofs: send }]
    };
    const token = `cashuA${btoa(JSON.stringify(tokenObj))}`;

    return {
      success: true,
      message: `Generated token for ${sendAmount} sats. Share it with the recipient.`,
      token
    };

  } catch (err) {
    return {
      success: false,
      message: err instanceof Error ? err.message : 'Failed to generate token'
    };
  }
}