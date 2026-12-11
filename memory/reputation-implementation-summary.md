# Reputation System & Freelancer Features - Implementation Summary

## Files Modified

### 1. `src/schema.sql`
- Added `'freelancer'` to the users role CHECK constraint
- Created `reviews` table for storing ratings and reviews
- Created `worker_profiles` table for freelancer reputation data

### 2. `src/domain.js`
- Added `calculateReputation(workerId)` - calculates score from rating, completed jobs, and total ratings
- Added `updateWorkerReputation(userId)` - updates profile stats from reviews and quote requests
- Added `getTopFreelancers(p)` - gets paginated list of freelancers filtered by rating/completed
- Added `getWorkerProfile(userId)` - gets complete profile with user data
- Added `createWorkerProfile(userId, initialData)` - creates new worker profile
- Added `updateWorkerProfile(userId, data)` - updates profile fields
- Added `addReview(reviewerId, revieweeId, rating, title, comment, type, companyId)` - adds review and updates reputation
- Added `getFreelancerReviews(userId, p)` - gets paginated reviews for a freelancer

### 3. `src/auth.js`
- Added `roleProblem(role)` function for role validation

### 4. `src/routes/public.js`
- Added `GET /freelancers` - list freelancers with filters
- Added `GET /freelancers/:id` - individual freelancer profile
- Added `GET /minha-reputacao` - freelancer's own reputation page (requires login)
- Added `GET /demandas` - available demands for freelancers (requires login)
- Added `POST /demandas/:id/aceitar` - accept a demand (requires login)
- Added `POST /demandas/:id/recusar` - reject a demand (requires login)
- Added `POST /freelancers/:id/resenha` - submit review (requires login, CSRF, spam check)
- Added `GET /admin/reputacao` - admin reputation report (requires admin role)

### 5. New View Files
- `views/freelancer/list.ejs` - Freelancer listing page with filters
- `views/freelancer/profile.ejs` - Individual freelancer profile page
- `views/freelancer/reputation.ejs` - Freelancer's personal reputation dashboard
- `views/admin/reputacao.ejs` - Admin reputation report page

## Database Schema Changes

### Users Table
- Role constraint updated: `CHECK (role IN ('buscador','anunciante','admin','freelancer'))`

### New: reviews Table
- id, reviewer_id, reviewee_id, rating (1-5), title, comment, type, company_id, created_at
- Indexes on reviewee_id and company_id

### New: worker_profiles Table
- user_id (PK, FK to users), bio, hourly_rate, skills (JSON), completed_jobs, average_rating, total_ratings, created_at, updated_at

## API Endpoints Summary

### Public Endpoints
- `GET /freelancers` - Browse freelancers with search/filter
- `GET /freelancers/:id` - View freelancer profile

### Authenticated (Freelancer) Endpoints
- `GET /minha-reputacao` - My reputation dashboard
- `GET /demandas` - Available demands to accept
- `POST /demandas/:id/aceitar` - Accept demand
- `POST /demandas/:id/recusar` - Reject demand

### Admin Endpoints
- `GET /admin/reputacao` - Full reputation report

### Review Endpoints
- `POST /freelancers/:id/resenha` - Submit review (1-5 stars)

## Reputation Score Formula
```
score = (average_rating × 10) + (completed_jobs × 0.5) + (total_ratings × 0.1)
```

## Key Features
1. **Freelancer Role**: Users can register with role 'freelancer'
2. **Profile Management**: Freelancers can set bio, hourly rate, and skills
3. **Rating System**: 1-5 star reviews from anunciantes (compradores)
4. **Reputation Score**: Combined metric considering rating, completed jobs, and total reviews
5. **Demand System**: Freelancers can view, accept, and reject quote requests
6. **Admin Oversight**: Full admin dashboard with statistics and filtering
7. **No New Dependencies**: Uses existing better-sqlite3 and auth system

## Migration Path
- Existing schema updated backward-compatibly
- New tables created with `IF NOT EXISTS`
- Role constraint additive (freelancer added to existing set)
- Profile creation happens on-first-use via `createWorkerProfile`
