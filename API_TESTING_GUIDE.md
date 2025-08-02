# Cashu Token API Testing Guide

This guide provides curl commands to test the Cashu token send and receive endpoints.

## Prerequisites

1. Start the server:
```bash
npm run dev
```

2. The server should be running on `http://localhost:3000`

## API Endpoints

### 1. Health Check
Test if the server is running:
```bash
curl http://localhost:3000/health
```

Expected response:
```json
{
  "status": "OK",
  "timestamp": "2025-01-01T12:00:00.000Z",
  "uptime": 123.456,
  "environment": "development"
}
```

### 2. API Info
Get information about available endpoints:
```bash
curl http://localhost:3000/api
```

Expected response:
```json
{
  "message": "Cashu Token Storage API",
  "version": "1.0.0",
  "endpoints": {
    "health": "/health",
    "balance": "/api/balance",
    "send": "/api/send",
    "receive": "/api/receive",
    "proofs": "/api/proofs"
  }
}
```

### 3. Check Balance
Get current balance from stored proofs:
```bash
curl http://localhost:3000/api/balance
```

Expected response:
```json
{
  "success": true,
  "message": "Balance retrieved successfully",
  "data": {
    "balance": 0,
    "proofCount": 0,
    "unit": "sat"
  },
  "timestamp": "2025-01-01T12:00:00.000Z"
}
```

### 4. Receive Token
Import a Cashu token to add proofs to storage:

```bash
curl -X POST http://localhost:3000/api/receive \
  -H "Content-Type: application/json" \
  -d '{
    "token": "cashuAeyJ0b2tlbiI6W3sibWludCI6Imh0dHBzOi8vODMzMy5zcGFjZTozMzM4IiwicHJvb2ZzIjpbeyJhbW91bnQiOjEsInNlY3JldCI6IjQwNzlmOTQwZjc3Yjk5NGE1Y2I3MzY4M2M4YWE2YTZmNzY2ZjRmNGE0ZjVhNGY2YTZmNzY2ZjRmNGE0ZjVhNCIsIkMiOiIwMjc5YmU2NjdlZjlkY2JiYWM1NWEwNjI5NWNlODcwYjA3MDI5YmZjZGIyZGNlMjhkOTU5ZjJhZjc2NzMwNTM5NTciLCJpZCI6IjAwOWExZjI5MzI1M2U0MWUifV19XX0=",
    "mintUrl": "https://8333.space:3338"
  }'
```

**Parameters:**
- `token` (required): The Cashu token string to import
- `mintUrl` (optional): The mint URL (defaults to environment variable or fallback)
- `unit` (optional): The unit type (defaults to "sat")

Expected success response:
```json
{
  "success": true,
  "message": "Successfully imported 1 sats!",
  "data": {
    "importedAmount": 1,
    "balanceBefore": 0,
    "balanceAfter": 1,
    "mintUrl": "https://8333.space:3338"
  },
  "timestamp": "2025-01-01T12:00:00.000Z"
}
```

Expected error response (invalid token):
```json
{
  "success": false,
  "message": "Invalid token format. Please check and try again.",
  "timestamp": "2025-01-01T12:00:00.000Z"
}
```

### 5. Send Token
Generate a send token for a specified amount:

```bash
curl -X POST http://localhost:3000/api/send \
  -H "Content-Type: application/json" \
  -d '{
    "amount": 1,
    "mintUrl": "https://8333.space:3338"
  }'
```

**Parameters:**
- `amount` (required): The amount to send (must be positive number)
- `mintUrl` (optional): The mint URL (defaults to environment variable or fallback)
- `unit` (optional): The unit type (defaults to "sat")

Expected success response:
```json
{
  "success": true,
  "message": "Generated token for 1 sats. Share it with the recipient.",
  "data": {
    "token": "cashuAeyJ0b2tlbiI6W3sibWludCI6Imh0dHBzOi8vODMzMy5zcGFjZTozMzM4IiwicHJvb2ZzIjpbeyJhbW91bnQiOjEsInNlY3JldCI6IjQwNzlmOTQwZjc3Yjk5NGE1Y2I3MzY4M2M4YWE2YTZmNzY2ZjRmNGE0ZjVhNGY2YTZmNzY2ZjRmNGE0ZjVhNCIsIkMiOiIwMjc5YmU2NjdlZjlkY2JiYWM1NWEwNjI5NWNlODcwYjA3MDI5YmZjZGIyZGNlMjhkOTU5ZjJhZjc2NzMwNTM5NTciLCJpZCI6IjAwOWExZjI5MzI1M2U0MWUifV19XX0=",
    "amount": 1,
    "mintUrl": "https://8333.space:3338",
    "remainingBalance": 0
  },
  "timestamp": "2025-01-01T12:00:00.000Z"
}
```

Expected error response (insufficient balance):
```json
{
  "success": false,
  "message": "Amount exceeds available balance",
  "timestamp": "2025-01-01T12:00:00.000Z"
}
```

### 6. Get All Proofs (Debug/Admin)
Retrieve all stored proofs:
```bash
curl http://localhost:3000/api/proofs
```

Expected response:
```json
{
  "success": true,
  "message": "Proofs retrieved successfully",
  "data": {
    "proofs": [
      {
        "amount": 1,
        "secret": "4079f940f77b994a5cb73683c8aa6a6f766f4f4a4f5a4f6a6f766f4f4a4f5a4",
        "C": "0279be667ef9dcbbac55a0629ce870b07029bfcdb2dce28d959f2af767305395",
        "id": "009a1f293253e41e"
      }
    ],
    "count": 1,
    "totalAmount": 1
  },
  "timestamp": "2025-01-01T12:00:00.000Z"
}
```

### 7. Clear All Proofs (Debug/Admin)
Clear all stored proofs:
```bash
curl -X DELETE http://localhost:3000/api/proofs
```

Expected response:
```json
{
  "success": true,
  "message": "All proofs cleared successfully",
  "data": {
    "balance": 0,
    "proofCount": 0
  },
  "timestamp": "2025-01-01T12:00:00.000Z"
}
```

## Testing Workflow

1. **Start with empty wallet:**
   ```bash
   curl http://localhost:3000/api/balance
   ```

2. **Receive a token:**
   ```bash
   curl -X POST http://localhost:3000/api/receive \
     -H "Content-Type: application/json" \
     -d '{"token": "YOUR_CASHU_TOKEN_HERE"}'
   ```

3. **Check updated balance:**
   ```bash
   curl http://localhost:3000/api/balance
   ```

4. **Send some amount:**
   ```bash
   curl -X POST http://localhost:3000/api/send \
     -H "Content-Type: application/json" \
     -d '{"amount": 1}'
   ```

5. **Check remaining balance:**
   ```bash
   curl http://localhost:3000/api/balance
   ```

## Error Handling

The API returns consistent error responses:

```json
{
  "success": false,
  "message": "Error description",
  "timestamp": "2025-01-01T12:00:00.000Z"
}
```

Common HTTP status codes:
- `200`: Success
- `400`: Bad Request (validation errors)
- `500`: Internal Server Error

## Environment Variables

You can set these environment variables:
- `PORT`: Server port (default: 3000)
- `DEFAULT_MINT_URL`: Default mint URL (default: https://8333.space:3338)
- `NODE_ENV`: Environment (development/production)

## Notes

- All amounts are in satoshis (sats)
- Tokens are base64-encoded JSON objects
- The wallet automatically manages proof splitting and combining
- Database file (`cashu.db`) is created in the project root
- All endpoints return timestamps in ISO 8601 format