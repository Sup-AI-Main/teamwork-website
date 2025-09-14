# Vercel Frontend + Railway Backend Connection Setup

This guide explains how to connect your Vercel-deployed frontend to your Railway-deployed backend using environment variables.

## Railway Backend URLs

Your backend is deployed on Railway with these URLs:

### Production URL (Public)
```
https://aitoolkithub-backend-production.up.railway.app
```

### Internal URL (Railway Network)
```
https://aitoolkithub-backend.railway.internal:8080
```

## Vercel Environment Variable Configuration

### Step 1: Access Vercel Dashboard
1. Go to [Vercel Dashboard](https://vercel.com/dashboard)
2. Select your frontend project
3. Go to **Settings** → **Environment Variables**

### Step 2: Add Environment Variables

Add these environment variables in Vercel:

#### Primary Backend URL
```
Name: VITE_API_BASE_URL
Value: https://aitoolkithub-backend-production.up.railway.app
Environments: Production, Preview, Development
```

#### Alternative Railway URL (Optional)
```
Name: VITE_RAILWAY_PUBLIC_URL
Value: https://aitoolkithub-backend-production.up.railway.app
Environments: Production, Preview, Development
```

### Step 3: Redeploy Frontend
After adding environment variables:
1. Go to **Deployments** tab
2. Click **Redeploy** on the latest deployment
3. Select **Use existing Build Cache** (optional)
4. Click **Redeploy**

## Automatic Fallback System

The frontend now includes an intelligent fallback system that tries multiple URLs:

1. **VITE_API_BASE_URL** (Vercel environment variable)
2. **VITE_RAILWAY_PUBLIC_URL** (Alternative environment variable)
3. **https://aitoolkithub-backend-production.up.railway.app** (Hardcoded production)
4. **https://aitoolkithub-backend.railway.internal:8080** (Internal Railway network)
5. **http://localhost:8080** (Local development fallback)

## Connection Flow

```mermaid
graph TD
    A[Frontend Request] --> B{VITE_API_BASE_URL set?}
    B -->|Yes| C[Try Primary URL]
    B -->|No| D[Try Railway Public URL]
    C -->|Success| E[Return Response]
    C -->|Fail| F[Try Next Fallback]
    D -->|Success| E
    D -->|Fail| F
    F --> G[Try Internal Railway URL]
    G -->|Success| E
    G -->|Fail| H[Try Localhost]
    H -->|Success| E
    H -->|Fail| I[All Connections Failed]
```

## Testing the Connection

### Method 1: Browser Console
Open browser console on your Vercel site and check for:
```
Attempting connection to: https://aitoolkithub-backend-production.up.railway.app/api/...
Successfully connected to: https://aitoolkithub-backend-production.up.railway.app/api/...
```

### Method 2: Network Tab
1. Open Developer Tools → Network tab
2. Perform any action that makes API calls
3. Check if requests go to the correct Railway URL

### Method 3: API Test
Try accessing these endpoints directly:
- Health Check: `https://aitoolkithub-backend-production.up.railway.app/actuator/health`
- API Status: `https://aitoolkithub-backend-production.up.railway.app/api/auth/me`

## Troubleshooting

### Issue: CORS Errors
**Solution**: Ensure your Railway backend CORS configuration includes your Vercel domain:
```properties
# In application.properties
cors.allowed-origins=https://your-vercel-app.vercel.app,http://localhost:3000
```

### Issue: 404 Not Found
**Possible Causes**:
1. Railway deployment failed
2. Backend not listening on PORT environment variable
3. Incorrect endpoint paths

**Solution**: Check Railway deployment logs and ensure backend is running

### Issue: Connection Timeout
**Solution**: The fallback system will automatically try alternative URLs

### Issue: Environment Variables Not Working
**Solution**:
1. Verify variable names start with `VITE_`
2. Redeploy after adding variables
3. Check Vercel build logs for environment variable loading

## Local Development

For local development, create a `.env` file:
```env
# Use Railway production for local testing
VITE_API_BASE_URL=https://aitoolkithub-backend-production.up.railway.app

# Or use local backend
# VITE_API_BASE_URL=http://localhost:8080
```

## Security Notes

1. **Environment Variables**: Only `VITE_` prefixed variables are exposed to the browser
2. **HTTPS**: Always use HTTPS URLs for production
3. **CORS**: Ensure proper CORS configuration on the backend
4. **API Keys**: Never put sensitive API keys in frontend environment variables

## Verification Checklist

- [ ] Environment variables added to Vercel
- [ ] Frontend redeployed after adding variables
- [ ] Railway backend is running and accessible
- [ ] CORS configuration includes Vercel domain
- [ ] API endpoints return expected responses
- [ ] Browser console shows successful connections
- [ ] No CORS or network errors in browser

## Support

If you encounter issues:
1. Check Vercel deployment logs
2. Check Railway deployment logs
3. Verify environment variable configuration
4. Test API endpoints directly
5. Check browser console for connection attempts