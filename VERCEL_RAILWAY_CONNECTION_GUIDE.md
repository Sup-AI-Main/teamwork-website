# Vercel Frontend to Railway Backend Connection Guide

This guide will help you connect your Vercel-deployed frontend to your Railway-deployed backend.

## Step 1: Get Your Railway Backend URL

1. Go to your Railway dashboard: https://railway.app/dashboard
2. Select your backend project (AIToolKitHub-backend)
3. Go to **Settings** → **Networking**
4. Click **Generate Domain** if you haven't already
5. Copy the generated URL (format: `https://your-project-name.up.railway.app`)

## Step 2: Configure Vercel Environment Variables

1. Go to your Vercel dashboard: https://vercel.com/dashboard
2. Select your frontend project
3. Go to **Settings** → **Environment Variables**
4. Add/Update these variables:
   - **Name**: `VITE_API_BASE_URL`
   - **Value**: Your Railway URL (e.g., `https://your-project-name.up.railway.app`)
   - **Environment**: Production, Preview, Development (select all)
5. Click **Save**

## Step 3: Configure Railway CORS Settings

1. In your Railway dashboard, go to your backend project
2. Go to **Variables** tab
3. Add/Update this environment variable:
   - **Name**: `CORS_ALLOWED_ORIGINS`
   - **Value**: `https://your-vercel-app.vercel.app,http://localhost:3000,http://localhost:5173`
   - Replace `your-vercel-app` with your actual Vercel app name
4. Click **Add** or **Update**

## Step 4: Redeploy Both Applications

### Railway (Backend):
- Railway will automatically redeploy when you update environment variables
- Wait for the deployment to complete (check the **Deployments** tab)

### Vercel (Frontend):
1. Go to **Deployments** tab in your Vercel project
2. Click **Redeploy** on the latest deployment
3. Or push a new commit to trigger automatic deployment

## Step 5: Test the Connection

1. Open your Vercel app URL
2. Open browser developer tools (F12)
3. Go to **Network** tab
4. Try to perform an action that calls the backend (like login/register)
5. Check if API calls are going to your Railway URL

## Troubleshooting

### Common Issues:

1. **CORS Errors**:
   - Ensure your Vercel domain is in `CORS_ALLOWED_ORIGINS`
   - Check that Railway has redeployed with new CORS settings

2. **404 Not Found**:
   - Verify your Railway URL is correct and accessible
   - Check that your backend is running (Railway dashboard → Deployments)

3. **Environment Variables Not Working**:
   - Ensure you've redeployed Vercel after adding variables
   - Check variable names are exactly: `VITE_API_BASE_URL`

### Testing Commands:

You can test the connection using these curl commands:

```bash
# Test Railway backend health
curl https://your-railway-url.up.railway.app/api/health

# Test CORS from your Vercel domain
curl -H "Origin: https://your-vercel-app.vercel.app" \
     -H "Access-Control-Request-Method: GET" \
     -H "Access-Control-Request-Headers: Content-Type" \
     -X OPTIONS \
     https://your-railway-url.up.railway.app/api/health
```

## Quick Checklist

- [ ] Railway backend is deployed and running
- [ ] Railway domain is generated and accessible
- [ ] Vercel environment variable `VITE_API_BASE_URL` is set to Railway URL
- [ ] Railway environment variable `CORS_ALLOWED_ORIGINS` includes Vercel domain
- [ ] Both applications have been redeployed
- [ ] Frontend is making API calls to Railway URL (check Network tab)

## Need Help?

If you're still having issues:
1. Check the Railway logs: Dashboard → your project → Deployments → View Logs
2. Check Vercel function logs: Dashboard → your project → Functions tab
3. Use browser developer tools to inspect network requests and console errors

Your frontend should now be successfully connected to your Railway backend!