# Database Setup Guide

## 🗄️ Setting up Supabase Database

### Step 1: Create a Supabase Project

1. Go to [supabase.com](https://supabase.com)
2. Sign up or log in
3. Click "New Project"
4. Choose your organization
5. Enter project details:
   - **Name**: `my-notes-app`
   - **Database Password**: Choose a strong password
   - **Region**: Choose closest to you
6. Click "Create new project"

### Step 2: Get Your Credentials

1. Go to **Settings** → **API**
2. Copy the following values:
   - **Project URL** (looks like: `https://your-project.supabase.co`)
   - **Anon public key** (starts with `eyJ...`)

### Step 3: Configure Environment Variables

1. Copy `env.example` to `.env.local`:
   ```bash
   cp env.example .env.local
   ```

2. Edit `.env.local` and add your credentials:
   ```env
   NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
   NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJ...
   ```

### Step 4: Create the Database Table

1. Go to **SQL Editor** in your Supabase dashboard
2. Copy and paste the contents of `database/schema.sql`
3. Click **Run** to create the table

### Step 5: Test Your Setup

1. Start your development server:
   ```bash
   npm run dev
   ```

2. Visit `http://localhost:3001`
3. Try creating a note - it should save to the database!

## 🔧 Alternative Database Options

### MongoDB Atlas
```bash
npm install mongodb
```

### PlanetScale (MySQL)
```bash
npm install @planetscale/database
```

### Local SQLite
```bash
npm install sqlite3 better-sqlite3
```

## 🚀 Production Deployment

### Vercel (Recommended)
1. Push your code to GitHub
2. Connect to Vercel
3. Add environment variables in Vercel dashboard
4. Deploy!

### Other Platforms
- **Netlify**: Similar to Vercel
- **Railway**: Good for full-stack apps
- **DigitalOcean**: More control, requires more setup

## 🔒 Security Notes

- Never commit `.env.local` to version control
- Use Row Level Security (RLS) in production
- Consider adding authentication for user-specific notes
- Regularly backup your database

## 📊 Database Schema

The notes table includes:
- `id`: UUID primary key
- `title`: Note title
- `content`: Note content
- `tags`: Array of tags
- `tasks`: JSON array of tasks
- `created_at`: Timestamp
- `updated_at`: Timestamp

## 🆘 Troubleshooting

### Common Issues:
1. **"Invalid API key"**: Check your environment variables
2. **"Table doesn't exist"**: Run the SQL schema
3. **CORS errors**: Check your Supabase settings
4. **Connection refused**: Verify your project URL

### Getting Help:
- [Supabase Docs](https://supabase.com/docs)
- [Next.js API Routes](https://nextjs.org/docs/api-routes/introduction)
- [React Query](https://tanstack.com/query/latest) (for advanced caching)
