import { Router, Request, Response } from 'express';
import { generateSendToken, importToken } from '../utils/cashuUtils.js';
import { WalletManager } from '../utils/walletManager.js';
import { cashuStorage } from '../database/operations.js';
import { getDecodedToken } from '@cashu/cashu-ts';

const router = Router();

// Request/Response interfaces
interface SendTokenRequest {
  amount: number;
  mintUrl?: string;
  unit?: string;
}

interface ReceiveTokenRequest {
  token: string;
  mintUrl?: string;
  unit?: string;
}

interface ApiResponse<T = any> {
  success: boolean;
  message: string;
  data?: T;
  timestamp: string;
}

/**
 * POST /api/send
 * Generate a send token for a specified amount
 */
router.post('/send', async (req: Request, res: Response): Promise<void> => {
  try {
    const { amount, mintUrl, unit = 'sat' }: SendTokenRequest = req.body;

    // Validation
    if (!amount || typeof amount !== 'number' || amount <= 0) {
      res.status(400).json({
        success: false,
        message: 'Valid amount is required',
        timestamp: new Date().toISOString()
      } as ApiResponse);
      return;
    }

    // Get mint URL (from request or default)
    const targetMintUrl = mintUrl || WalletManager.getDefaultMintUrl();

    // Get wallet instance
    const wallet = await WalletManager.getWallet(targetMintUrl, unit);

    // Get current balance for this specific mint
    const currentBalance = cashuStorage.getTotalBalance(targetMintUrl);

    // Generate send token
    const result = await generateSendToken(
      wallet,
      amount,
      currentBalance,
      targetMintUrl
    );

    if (result.success) {
      res.status(200).json({
        success: true,
        message: result.message,
        data: {
          token: result.token,
          amount: amount,
          mintUrl: targetMintUrl,
          remainingBalance: currentBalance - amount
        },
        timestamp: new Date().toISOString()
      } as ApiResponse);
    } else {
      res.status(400).json({
        success: false,
        message: result.message,
        timestamp: new Date().toISOString()
      } as ApiResponse);
    }

  } catch (error) {
    console.error('Send token error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error while generating send token',
      timestamp: new Date().toISOString()
    } as ApiResponse);
  }
});

/**
 * POST /api/receive
 * Import a Cashu token and add proofs to storage
 */
router.post('/receive', async (req: Request, res: Response): Promise<void> => {
  try {
    const { token }: ReceiveTokenRequest = req.body;
    
    const { mint: mintUrl, proofs: tokenProofs, unit: unit } = getDecodedToken(token);

    // Validation
    if (!token || typeof token !== 'string' || !token.trim()) {
      res.status(400).json({
        success: false,
        message: 'Valid token is required',
        timestamp: new Date().toISOString()
      } as ApiResponse);
      return;
    }

    // Get mint URL (from request or default)
    const targetMintUrl = mintUrl || WalletManager.getDefaultMintUrl();

    // Get wallet instance
    const wallet = await WalletManager.getWallet(targetMintUrl, unit);

    // Get total balance across all mints before import
    const balanceBefore = cashuStorage.getTotalBalance();

    // Import token
    const result = await importToken(wallet, token.trim(), targetMintUrl);

    if (result.success) {
      // Get total balance across all mints after import
      const balanceAfter = cashuStorage.getTotalBalance();
      
      res.status(200).json({
        success: true,
        message: result.message,
        data: {
          importedAmount: result.importedAmount,
          balanceBefore: balanceBefore,
          balanceAfter: balanceAfter,
          mintUrl: targetMintUrl
        },
        timestamp: new Date().toISOString()
      } as ApiResponse);
    } else {
      res.status(400).json({
        success: false,
        message: result.message,
        timestamp: new Date().toISOString()
      } as ApiResponse);
    }

  } catch (error) {
    console.error('Receive token error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error while importing token',
      timestamp: new Date().toISOString()
    } as ApiResponse);
  }
});

/**
 * GET /api/balance
 * Get current balance from stored proofs
 */
router.get('/balance', async (req: Request, res: Response) => {
  try {
    // Get total balance across all mints
    const totalBalance = cashuStorage.getTotalBalance();
    const totalProofCount = cashuStorage.getAllProofs().length;

    res.status(200).json({
      success: true,
      message: 'Balance retrieved successfully',
      data: {
        balance: totalBalance,
        proofCount: totalProofCount,
        unit: 'sat'
      },
      timestamp: new Date().toISOString()
    } as ApiResponse);

  } catch (error) {
    console.error('Balance retrieval error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error while retrieving balance',
      timestamp: new Date().toISOString()
    } as ApiResponse);
  }
});

/**
 * GET /api/proofs
 * Get all stored proofs (for debugging/admin purposes)
 */
router.get('/proofs', async (req: Request, res: Response) => {
  try {
    // Get all proofs across all mints
    const allProofs = cashuStorage.getAllProofs();

    res.status(200).json({
      success: true,
      message: 'Proofs retrieved successfully',
      data: {
        proofs: allProofs,
        count: allProofs.length,
        totalAmount: allProofs.reduce((sum, proof) => sum + proof.amount, 0)
      },
      timestamp: new Date().toISOString()
    } as ApiResponse);

  } catch (error) {
    console.error('Proofs retrieval error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error while retrieving proofs',
      timestamp: new Date().toISOString()
    } as ApiResponse);
  }
});

/**
 * DELETE /api/proofs
 * Clear all stored proofs (for testing/admin purposes)
 */
router.delete('/proofs', async (req: Request, res: Response) => {
  try {
    // Clear all proofs across all mints
    cashuStorage.clearAllProofs();

    res.status(200).json({
      success: true,
      message: 'All proofs cleared successfully',
      data: {
        balance: 0,
        proofCount: 0
      },
      timestamp: new Date().toISOString()
    } as ApiResponse);

  } catch (error) {
    console.error('Clear proofs error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error while clearing proofs',
      timestamp: new Date().toISOString()
    } as ApiResponse);
  }
});

export default router;