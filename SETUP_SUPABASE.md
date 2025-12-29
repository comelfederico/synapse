# Supabase Setup Guide for Synapse

This guide will walk you through setting up Supabase backend for your Synapse personal networking app.

## Step 1: Create a Supabase Project

1. Go to [https://supabase.com](https://supabase.com)
2. Sign in or create a free account
3. Click **"New Project"**
4. Fill in the project details:
   - **Name**: `synapse` (or any name you prefer)
   - **Database Password**: Create a strong password (save it somewhere safe!)
   - **Region**: Choose the region closest to you
5. Click **"Create new project"**
6. Wait ~2 minutes for the project to be provisioned

## Step 2: Get Your API Credentials

1. Once your project is ready, go to **Project Settings** (gear icon in sidebar)
2. Click on **"API"** in the left menu
3. You'll see two important values:
   - **Project URL**: Something like `https://xxxxx.supabase.co`
   - **anon public key**: A long string starting with `eyJ...`

## Step 3: Configure Environment Variables

1. Open the `.env.local` file in your project root
2. Replace the placeholder values with your actual Supabase credentials:

```env
VITE_SUPABASE_URL=https://your-project-id.supabase.co
VITE_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.your-actual-key-here
```

3. Save the file

**⚠️ IMPORTANT**: Never commit `.env.local` to git! It's already in `.gitignore`.

## Step 4: Create Database Tables

1. In your Supabase dashboard, click **"SQL Editor"** in the left sidebar
2. Click **"New query"**
3. Open the `SUPABASE_SCHEMA.sql` file in your project root
4. Copy the entire contents and paste into the SQL editor
5. Click **"Run"** (or press `Ctrl/Cmd + Enter`)
6. You should see success messages confirming tables were created

### Verify the Setup

After running the SQL, click **"Table Editor"** in the sidebar. You should see:
- **people** table with 1 row (the "Me" node)
- **connections** table (empty for now)

## Step 5: Restart Your Dev Server

1. Stop your current dev server (if running) with `Ctrl + C`
2. Start it again: `npm run dev`
3. Open [http://localhost:5173](http://localhost:5173)

You should see:
- **Loading screen** briefly while connecting to Supabase
- **Empty graph** with just the "Me" node (yellow dot)
- No error messages

## Step 6: Test the Connection

### Add a New Person

1. Click **"New Connection"** in the sidebar
2. Fill in:
   - Name: Test Person
   - Company: Test Company
   - Occasion: Testing Supabase
3. Make sure "Me" is selected in the connections
4. Click **"Save & Continue"**

### Verify in Supabase

1. Go back to Supabase dashboard
2. Click **"Table Editor"** → **"people"**
3. You should see 2 rows: "Me" and "Test Person"
4. Click **"connections"** table
5. You should see 1 connection linking them

### Test Page Refresh

1. **Refresh the page** in your browser
2. Your test person should **still be visible** in the graph
3. The connection line should **still be there**

✅ **If everything appears after refresh, Supabase is working correctly!**

## Step 7: Migrate Existing Data (Optional)

If you had data in localStorage before setting up Supabase, you can migrate it:

1. Open browser DevTools console (`F12`)
2. Run: `await window.migrateToSupabase()`
3. Check the console for migration results
4. Refresh the page to see your migrated data

To clear old localStorage data after successful migration:
```javascript
window.clearLocalStorage()
```

## Troubleshooting

### Error: "Missing Supabase environment variables"

- Check that `.env.local` exists and has the correct values
- Make sure variable names start with `VITE_`
- Restart the dev server after changing `.env.local`

### Error: "Failed to fetch people"

- Verify your Supabase project is active (not paused)
- Check that you ran the SQL schema script
- Verify the API URL and key are correct
- Check browser console for detailed error messages

### Error: "relation 'people' does not exist"

- You forgot to run the `SUPABASE_SCHEMA.sql` script
- Go to SQL Editor and run it now

### Connection lines disappear after refresh

- This was the old localStorage bug - should be fixed now!
- If still happening, check browser console for errors
- Verify the `connections` table has data in Supabase

### Free Tier Limits

Supabase free tier includes:
- **500 MB database** (plenty for personal networks)
- **1 GB file storage**
- **2 GB bandwidth/month**
- **50,000 monthly active users**
- Projects pause after 1 week of inactivity (reactivate instantly)

## Next Steps

Now that Supabase is set up:

1. ✅ Your data persists across page refreshes
2. ✅ You can access your network from any device
3. ✅ Data is automatically backed up by Supabase
4. 🔜 Later: Add authentication to keep your data private
5. 🔜 Later: Add real-time sync for multi-device usage

## Support

If you encounter issues:
1. Check the browser console for error messages
2. Verify your Supabase project is active at [supabase.com/dashboard](https://supabase.com/dashboard)
3. Review this setup guide step by step
4. Check Supabase documentation: [supabase.com/docs](https://supabase.com/docs)

---

**You're all set!** Start building your personal network graph. 🎉
