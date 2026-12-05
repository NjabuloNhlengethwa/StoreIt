# StoreIt

**A private, self-hosted alternative to industry-standard cloud storage.**

StoreIt is a simple, single-user personal cloud storage app you run yourself, so you stop paying for space you rarely use.

> **Status:** personal project, built for one user.

## Why I Built It

I was tired of paying an unreasonable amount of money for cloud storage I barely use. StoreIt gives me the storage I actually need, on infrastructure I control.

## Tech Stack

| Area                | Technology                       |
|---------------------|----------------------------------|
| **Frontend**        | Next.js                          |
| **Styling**         | Vanilla CSS                      |
| **Animations**      | Framer Motion / GSAP             |
| **Backend**         | Express.js on Node.js            |
| **Database**        | PostgreSQL (Supabase)            |
| **Media Storage**   | Cloudflare R2                    |
| **Auth**            | JWT via Supabase Auth            |
| **Job Management**  | Redis *(planned)*                |

## Getting Started

### Prerequisites

- Node.js 18 or newer
- A [Supabase](https://supabase.com) project
- A [Cloudflare R2](https://developers.cloudflare.com/r2/) bucket with an API token (access key ID and secret)

### 1. Clone the repository

```bash
git clone https://github.com/NjabuloNhlengethwa/StoreIt.git
cd StoreIt
```

### 2. Install dependencies

```bash
npm install
```

### 3. Configure environment variables

Create a `.env` file in the project root:

```dotenv
NODE_ENV="development"

# Supabase
SUPABASE_URL=
SUPABASE_PUBLISHABLE_KEY=
SUPABASE_SECRET_KEY=

# Cloudflare R2
R2_REGION=auto
R2_ACCESS_KEY_ID=
R2_SECRET_ACCESS_KEY=
R2_S3_ENDPOINT_URL=
R2_BUCKET=storeit

# Auth cookie names
SUPABASE_ACC_TKN_STRING="sb-access-token"
SUPABASE_REFR_TKN_STRING="sb-refresh-token"
```

| Variable                   | Where to find it                                                  |
|----------------------------|-------------------------------------------------------------------|
| `SUPABASE_URL`             | Supabase dashboard → Project Settings → API                       |
| `SUPABASE_PUBLISHABLE_KEY` | Same page (safe to expose to the browser)                         |
| `SUPABASE_SECRET_KEY`      | Same page (**server only, never expose or commit**)               |
| `R2_ACCESS_KEY_ID`         | Cloudflare → R2 → Manage API Tokens (works like a username)       |
| `R2_SECRET_ACCESS_KEY`     | Shown once when you create the token (works like a password)      |
| `R2_S3_ENDPOINT_URL`       | `https://<ACCOUNT_ID>.r2.cloudflarestorage.com`                   |
| `R2_BUCKET`                | The name of your R2 bucket                                        |

> Never commit your real `.env`. It is listed in `.gitignore`, and a blank `.env.example` is provided as a template.

### 4. Run the app

```bash
npm run dev
```

### Production build

```bash
npm run build
npm start
```

## Roadmap

- [ ] Redis-backed job management
- [ ] Release StoreIt as a free, public template for anyone who wants to move away from the big cloud storage providers
