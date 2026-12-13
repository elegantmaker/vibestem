# VIBESTEM

> Explore. Experiment. Understand. Engineer.

A premium, multilingual STEM learning platform for grades 8–11. Secure Google
sign-in, a real student dashboard, and instant switching between English,
Uzbek, and Russian.

**Live demo:** https://vibestem.vercel.app

## Tech Stack

- Next.js 16 (App Router) + TypeScript
- Tailwind CSS
- Supabase (PostgreSQL + Google OAuth + Row Level Security)
- Vercel

## What It Does

- Google sign-in with automatic profile creation
- Protected routes — the student area is locked behind authentication
- Three-language interface (EN / UZ / RU)
- Fully responsive (desktop and mobile)

## Run It Locally

    git clone https://github.com/elegantmaker/vibestem.git
    cd vibestem
    npm install
    npm run dev

Add a `.env.local` file with your Supabase URL and anon key.

## What I Learned

The site ran fine in dev but failed Vercel's production build on a
TypeScript type mismatch in the i18n files. It taught me that a passing dev
server is not proof the production build will pass — you have to run the
build locally too.

---

Built by Asadbek Tursunboyev · elegantmeadowl@gmail.com