# Welcome to your Lovable project

## Project info

**URL**: https://lovable.dev/projects/cd784274-5831-4e1a-9b71-d3df4e8325c6

## How can I edit this code?

There are several ways of editing your application.

**Use Lovable**

Simply visit the [Lovable Project](https://lovable.dev/projects/cd784274-5831-4e1a-9b71-d3df4e8325c6) and start prompting.

Changes made via Lovable will be committed automatically to this repo.

**Use your preferred IDE**

If you want to work locally using your own IDE, you can clone this repo and push changes. Pushed changes will also be reflected in Lovable.

The only requirement is having Node.js & npm installed - [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating)

Follow these steps:

```sh
# Step 1: Clone the repository using the project's Git URL.
git clone <YOUR_GIT_URL>

# Step 2: Navigate to the project directory.
cd <YOUR_PROJECT_NAME>

# Step 3: Install the necessary dependencies.
npm i

# Step 4: Start the development server with auto-reloading and an instant preview.
npm run dev
```

**Edit a file directly in GitHub**

- Navigate to the desired file(s).
- Click the "Edit" button (pencil icon) at the top right of the file view.
- Make your changes and commit the changes.

**Use GitHub Codespaces**

- Navigate to the main page of your repository.
- Click on the "Code" button (green button) near the top right.
- Select the "Codespaces" tab.
- Click on "New codespace" to launch a new Codespace environment.
- Edit files directly within the Codespace and commit and push your changes once you're done.

## What technologies are used for this project?

This project is built with:

- Vite
- TypeScript
- React
- shadcn-ui
- Tailwind CSS

## How can I deploy this project?

Simply open [Lovable](https://lovable.dev/projects/cd784274-5831-4e1a-9b71-d3df4e8325c6) and click on Share -> Publish.

## Can I connect a custom domain to my Lovable project?

Yes, you can!

To connect a domain, navigate to Project > Settings > Domains and click Connect Domain.

Read more here: [Setting up a custom domain](https://docs.lovable.dev/tips-tricks/custom-domain#step-by-step-guide)

## Backend / Data Persistence

This app supports a Supabase backend for permanent storage. Reports are synced from/to Supabase when credentials are provided.

### 1) Create Supabase project and set env

Create a project at https://supabase.com and copy your Project URL and anon key.

Add these to your `.env.local` (create if missing):

```
VITE_SUPABASE_URL=your-project-url
VITE_SUPABASE_ANON_KEY=your-anon-key
```

### 2) Create tables and storage

Run this SQL in Supabase SQL editor:

```
create table if not exists public.issues (
  id bigserial primary key,
  report_id text not null,
  title text not null,
  description text not null,
  category text not null,
  department text not null,
  priority text not null,
  status text not null default 'Pending',
  reporter text,
  location text,
  lat double precision not null,
  lng double precision not null,
  image_url text,
  created_at timestamp with time zone default now()
);

create index if not exists issues_created_at_idx on public.issues(created_at desc);
```

Create a storage bucket named `attachments` and mark it public.

### 3) Development

- On report submit, images are uploaded to `attachments/` and the report is inserted into `public.issues`.
- Admin dashboard "Live Issue Map" renders all reports from the DB with pins.
- If Supabase is not configured, the app falls back to local storage with seeded mock data.