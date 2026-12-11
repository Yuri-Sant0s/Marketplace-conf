# Reputation System & Freelancer Features Plan

## Overview
Adding a reputation system and freelancer features to Pesponto, enabling workers/freelancers to:
- Have a user role of 'freelancer'
- Build reputation through completed jobs and ratings
- View and pick up/demands/requests
- Get rated by anunciantes (compradores)

## Database Changes

### 1. Update users table role constraint
- Add 'freelancer' to the CHECK constraint alongside 'buscador', 'anunciante', 'admin'

### 2. Create `reviews` table
```sql
CREATE TABLE IF NOT EXISTS reviews (
  id          INTEGER PRIMARY KEY AUTOINCREMENT,
  reviewer_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,  -- quem avaliou
  reviewee_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,  -- quem foi avaliado
  rating      INTEGER NOT NULL CHECK (rating >= 1 AND rating <= 5),
  title       TEXT NOT NULL,
  comment     TEXT,
  created_at  TEXT NOT NULL DEFAULT (datetime('now')),
  type        TEXT NOT NULL DEFAULT 'job' CHECK (type IN ('job', 'service', 'company')),
  company_id  INTEGER REFERENCES companies(id) ON DELETE SET NULL
);
CREATE INDEX IF NOT EXISTS idx_reviews_reviewee ON reviews(reviewee_id);
CREATE INDEX IF NOT EXISTS idx_reviews_company ON reviews(company_id);
```

### 3. Create `worker_profiles` table
```sql
CREATE TABLE IF NOT EXISTS worker_profiles (
  user_id     INTEGER PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  bio         TEXT,
  hourly_rate INTEGER,          -- pretata hora/serviço
  skills      TEXT NOT NULL DEFAULT '[]',  -- JSON array
  completed_jobs INTEGER NOT NULL DEFAULT 0,
  average_rating REAL NOT NULL DEFAULT 0,
  total_ratings INTEGER NOT NULL DEFAULT 0,
  created_at  TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at  TEXT NOT NULL DEFAULT (datetime('now'))
);
```

### 4. Add `reputation_score` to users or worker_profiles
- Calculate: (average_rating * 10) + (completed_jobs * 0.5) + (total_ratings * 0.1)

## API Endpoints Needed

### Public endpoints:
- `GET /freelancers` - List freelancers with search/filter
- `GET /freelancers/:id` - Profile page with reputation stats
- `GET /freelancers/:id/reviews` - Reviews for a freelancer

### Authenticated (freelancer) endpoints:
- `GET /minha-reputacao` - Minha reputação e estatísticas
- `GET /demandas` - Ver demandas disponíveis para pegar
- `POST /demandas/:id/aceitar` - Aceitar uma demanda
- `POST /demandas/:id/recusar` - Recusar uma demanda

### Admin endpoints:
- `GET /admin/reputacao` - Relatório geral de reputação

## Frontend/UI Changes

### New pages:
- `views/freelancer/` directory with profile, search, and dashboard
- Update `painel/` to include freelancer-specific actions

### Components needed:
- Reputation bar/rating display
- Freelancer cards with score
- Demand/listing cards with "Aceitar" button
- Review form modal

## Workflow

1. **Freancer registers** - Signs up with role 'freelancer'
2. **Completes jobs** - Works on quote requests/services
3. **Gets rated** - Anunciante leaves rating/review
4. **Builds reputation** - Score increases over time
5. **Gets more demand access** - Higher reputation = better visibility

## Migration Strategy
- Add migration script to update existing schema
- Backfill worker_profiles for existing freelancers
- Calculate initial ratings from existing data

## Dependencies
- No new dependencies needed (better-sqlite3 already used)
- Util existing auth system
- Extend existing domain utilities
