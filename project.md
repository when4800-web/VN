# Velor Nuit — Full Product Specification
### Agent-Ready Technical & Product Document
**Version:** 1.0.0
**Classification:** Internal Build Reference
**Prepared For:** Development Agent / Engineering Team

---

## Table of Contents

1. [Product Vision](#1-product-vision)
2. [System Architecture Overview](#2-system-architecture-overview)
3. [Tech Stack](#3-tech-stack)
4. [Database Schema](#4-database-schema)
5. [UI/UX Specification](#5-uiux-specification)
6. [Feature Modules](#6-feature-modules)
7. [API Design](#7-api-design)
8. [Integrations](#8-integrations)
9. [Authentication & Security](#9-authentication--security)
10. [Workflow Diagrams](#10-workflow-diagrams)
11. [Sprint Cycles](#11-sprint-cycles)
12. [Non-Functional Requirements](#12-non-functional-requirements)
13. [Deployment & DevOps](#13-deployment--devops)

---

## 1. Product Vision

**Velor Nuit** is a travel photography social platform that goes beyond aesthetic image sharing. It transforms beautiful travel photos into actionable trip-planning intelligence. Where Instagram shows you travel, Velor Nuit helps you **do** travel.

### Core Value Proposition

| What Instagram Gives | What Velor Nuit Gives |
|---|---|
| A photo of Santorini | The exact GPS pin, best time of day, crowd level |
| Hashtag discovery | Map-first, geography-based browsing |
| Likes and comments | Trip-building, route planning, gear tagging |
| Algorithm-driven feed | Chronological + intent-based feed |
| Passive scrolling | Active trip planning |

### Target Users

- **Photographers** — serious travel/landscape photographers frustrated with Instagram's algorithm burying quality work
- **Travelers** — people actively planning trips who need real, useful visual references
- **Adventurers** — outdoor, hiking, and remote-location explorers
- **Gear Enthusiasts** — photographers who care about EXIF data, camera settings, and equipment

### Design Philosophy

- **Dark, editorial aesthetic** — "Velor Nuit" (Velvet Night) reflects a premium, moody visual identity
- **Map is the hero** — geography drives discovery, not hashtags
- **Context is content** — every photo carries metadata that is useful, not decorative
- **No algorithmic gatekeeping** — quality rises through community curation, not paid reach

---

## 2. System Architecture Overview

```
┌─────────────────────────────────────────────────────────────┐
│                      CLIENT LAYER                           │
│   React Native (iOS/Android)   +   Next.js (Web PWA)        │
└───────────────────┬─────────────────────────────────────────┘
                    │ HTTPS / WebSocket
┌───────────────────▼─────────────────────────────────────────┐
│                    API GATEWAY                              │
│              AWS API Gateway + Kong                         │
└──────┬──────────────────────────────────┬───────────────────┘
       │                                  │
┌──────▼──────┐                  ┌────────▼────────┐
│  REST API   │                  │  WebSocket API  │
│  (FastAPI)  │                  │  (Notifications │
│             │                  │   & Live Feed)  │
└──────┬──────┘                  └────────┬────────┘
       │                                  │
┌──────▼──────────────────────────────────▼────────┐
│                  SERVICE LAYER                    │
│  Auth · Post · Map · Search · Feed · Itinerary   │
│  Notification · Moderation · Analytics           │
└──────┬────────────────────────────────────────────┘
       │
┌──────▼──────────────────────────────────────────────────────┐
│                     DATA LAYER                              │
│  PostgreSQL + PostGIS   │  Redis Cache   │  Elasticsearch   │
│  AWS S3 (Media)         │  Cloudinary    │  Firebase FCM    │
└─────────────────────────────────────────────────────────────┘
```

### Microservice Breakdown

| Service | Responsibility |
|---|---|
| `auth-service` | JWT issuance, OAuth, session management |
| `post-service` | Photo upload, EXIF extraction, metadata storage |
| `map-service` | Geo-indexing, proximity queries, tile rendering |
| `feed-service` | Chronological + curated feed assembly |
| `search-service` | Full-text + geo search via Elasticsearch |
| `itinerary-service` | Route building, stop management, export |
| `notification-service` | Push, in-app, email notification dispatch |
| `moderation-service` | AI + manual content review pipeline |
| `analytics-service` | Event tracking, creator dashboards |

---

## 3. Tech Stack

### Frontend

| Layer | Technology | Reason |
|---|---|---|
| Mobile App | React Native + Expo | Cross-platform iOS/Android |
| Web App | Next.js 14 (App Router) | SSR for SEO, PWA support |
| State Management | Zustand + React Query | Lightweight, server-state aware |
| Map Rendering | Mapbox GL JS / Maps SDK | Custom dark map tiles, marker clustering |
| Styling | Tailwind CSS + NativeWind | Consistent design across web/native |
| Image Handling | Cloudinary SDK | Transformations, lazy loading, format optimization |
| Animations | Reanimated 3 (native) / Framer Motion (web) | Smooth transitions |

### Backend

| Layer | Technology | Reason |
|---|---|---|
| API Framework | FastAPI (Python) | Async, fast, auto-docs via OpenAPI |
| ORM | SQLAlchemy + Alembic | DB models + migrations |
| Task Queue | Celery + Redis | Background jobs (EXIF processing, notifications) |
| Cache | Redis | Session data, feed cache, rate limiting |
| Search | Elasticsearch | Full-text + geo-bounding-box queries |
| Real-time | Socket.IO over WebSocket | Notifications, live activity |
| File Storage | AWS S3 + Cloudinary | S3 for originals, Cloudinary for served transforms |

### Infrastructure

| Component | Technology |
|---|---|
| Hosting | AWS (ECS Fargate) |
| CDN | Cloudflare |
| Database | AWS RDS PostgreSQL 15 + PostGIS extension |
| CI/CD | GitHub Actions |
| Monitoring | Datadog + Sentry |
| Secrets | AWS Secrets Manager |
| Email | AWS SES |
| Push Notifications | Firebase Cloud Messaging (FCM) |

---

## 4. Database Schema

> All tables use UUID primary keys. `created_at` and `updated_at` on every table. Soft deletes via `deleted_at` column.

### `users`

```sql
CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  username VARCHAR(30) UNIQUE NOT NULL,
  email VARCHAR(255) UNIQUE NOT NULL,
  password_hash TEXT,
  full_name VARCHAR(100),
  bio TEXT,
  avatar_url TEXT,
  website_url TEXT,
  is_verified BOOLEAN DEFAULT FALSE,
  is_photographer BOOLEAN DEFAULT FALSE,
  location_city VARCHAR(100),
  location_country VARCHAR(100),
  follower_count INTEGER DEFAULT 0,
  following_count INTEGER DEFAULT 0,
  post_count INTEGER DEFAULT 0,
  account_type VARCHAR(20) DEFAULT 'standard', -- standard | creator | brand
  auth_provider VARCHAR(20) DEFAULT 'email',   -- email | google | apple
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  deleted_at TIMESTAMPTZ
);
```

### `posts`

```sql
CREATE TABLE posts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  caption TEXT,
  image_url TEXT NOT NULL,
  image_thumb_url TEXT,
  image_original_s3_key TEXT,

  -- Location Intelligence
  latitude DECIMAL(10, 8),
  longitude DECIMAL(11, 8),
  geo_point GEOGRAPHY(POINT, 4326),  -- PostGIS column for spatial queries
  location_name VARCHAR(200),
  location_city VARCHAR(100),
  location_country VARCHAR(100),
  location_place_id VARCHAR(100),    -- Google Places / Mapbox ID

  -- Temporal Intelligence
  shot_at TIMESTAMPTZ,               -- When the photo was taken (from EXIF or manual)
  best_time_of_day VARCHAR(50),      -- 'golden_hour_morning' | 'golden_hour_evening' | 'blue_hour' | 'midday' | 'night'
  best_season VARCHAR(20),           -- 'spring' | 'summer' | 'autumn' | 'winter' | 'any'

  -- EXIF / Gear Data
  camera_make VARCHAR(100),
  camera_model VARCHAR(100),
  lens_model VARCHAR(100),
  focal_length VARCHAR(20),
  aperture VARCHAR(20),
  shutter_speed VARCHAR(20),
  iso INTEGER,
  exif_extracted BOOLEAN DEFAULT FALSE,

  -- Travel Intelligence
  estimated_cost_usd DECIMAL(10,2),
  crowd_level VARCHAR(20),           -- 'low' | 'moderate' | 'high'
  accessibility VARCHAR(20),         -- 'easy' | 'moderate' | 'difficult' | 'extreme'
  permit_required BOOLEAN DEFAULT FALSE,
  permit_notes TEXT,

  -- Engagement
  like_count INTEGER DEFAULT 0,
  save_count INTEGER DEFAULT 0,
  comment_count INTEGER DEFAULT 0,
  view_count INTEGER DEFAULT 0,

  -- Moderation
  is_published BOOLEAN DEFAULT TRUE,
  is_featured BOOLEAN DEFAULT FALSE,
  moderation_status VARCHAR(20) DEFAULT 'approved', -- pending | approved | rejected

  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  deleted_at TIMESTAMPTZ
);

CREATE INDEX posts_geo_idx ON posts USING GIST(geo_point);
CREATE INDEX posts_user_id_idx ON posts(user_id);
CREATE INDEX posts_created_at_idx ON posts(created_at DESC);
```

### `follows`

```sql
CREATE TABLE follows (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  follower_id UUID REFERENCES users(id) ON DELETE CASCADE,
  following_id UUID REFERENCES users(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(follower_id, following_id)
);
```

### `likes`

```sql
CREATE TABLE likes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  post_id UUID REFERENCES posts(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(user_id, post_id)
);
```

### `saves` (Bookmarks)

```sql
CREATE TABLE saves (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  post_id UUID REFERENCES posts(id) ON DELETE CASCADE,
  collection_id UUID REFERENCES collections(id),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(user_id, post_id)
);
```

### `collections`

```sql
CREATE TABLE collections (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  name VARCHAR(100) NOT NULL,
  description TEXT,
  cover_post_id UUID REFERENCES posts(id),
  is_public BOOLEAN DEFAULT FALSE,
  post_count INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);
```

### `comments`

```sql
CREATE TABLE comments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  post_id UUID REFERENCES posts(id) ON DELETE CASCADE,
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  parent_comment_id UUID REFERENCES comments(id), -- for replies
  body TEXT NOT NULL,
  like_count INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  deleted_at TIMESTAMPTZ
);
```

### `itineraries`

```sql
CREATE TABLE itineraries (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  title VARCHAR(200) NOT NULL,
  description TEXT,
  cover_image_url TEXT,
  total_days INTEGER,
  total_cost_usd DECIMAL(10,2),
  is_public BOOLEAN DEFAULT FALSE,
  view_count INTEGER DEFAULT 0,
  save_count INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);
```

### `itinerary_stops`

```sql
CREATE TABLE itinerary_stops (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  itinerary_id UUID REFERENCES itineraries(id) ON DELETE CASCADE,
  post_id UUID REFERENCES posts(id),   -- can reference a community post
  stop_order INTEGER NOT NULL,
  day_number INTEGER,
  title VARCHAR(200),
  notes TEXT,
  latitude DECIMAL(10, 8),
  longitude DECIMAL(11, 8),
  created_at TIMESTAMPTZ DEFAULT NOW()
);
```

### `tags`

```sql
CREATE TABLE tags (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(50) UNIQUE NOT NULL,
  post_count INTEGER DEFAULT 0
);

CREATE TABLE post_tags (
  post_id UUID REFERENCES posts(id) ON DELETE CASCADE,
  tag_id UUID REFERENCES tags(id) ON DELETE CASCADE,
  PRIMARY KEY (post_id, tag_id)
);
```

### `notifications`

```sql
CREATE TABLE notifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  recipient_id UUID REFERENCES users(id) ON DELETE CASCADE,
  actor_id UUID REFERENCES users(id),
  type VARCHAR(50) NOT NULL,   -- 'like' | 'comment' | 'follow' | 'mention' | 'feature'
  post_id UUID REFERENCES posts(id),
  comment_id UUID REFERENCES comments(id),
  is_read BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);
```

### `gear_tags`

```sql
CREATE TABLE gear_tags (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  post_id UUID REFERENCES posts(id) ON DELETE CASCADE,
  gear_type VARCHAR(50),    -- 'camera' | 'lens' | 'tripod' | 'drone' | 'filter' | 'bag'
  brand VARCHAR(100),
  model VARCHAR(200),
  affiliate_url TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);
```

---

## 5. UI/UX Specification

### Design System

- **Color Palette:**
  - Background: `#0A0A0F` (deep navy-black)
  - Surface: `#131318` (elevated card)
  - Accent Primary: `#C5A96A` (warm gold)
  - Accent Secondary: `#7B9EAD` (muted teal)
  - Text Primary: `#F0EDE8` (warm white)
  - Text Secondary: `#8A8790` (muted grey)
  - Danger: `#E05C5C`
  - Success: `#4CAF82`

- **Typography:**
  - Display: `Playfair Display` (editorial, serif — for headings, hero text)
  - Body: `Inter` (clean, readable — for UI, captions, metadata)
  - Monospace: `JetBrains Mono` (for EXIF/camera data display)

- **Motion:** Smooth, 300ms ease transitions. No jarring cuts. Parallax on map layer.

---

### Screen Map

```
App Root
├── Onboarding
│   ├── Splash Screen
│   ├── Sign Up (Email / Google / Apple)
│   ├── Profile Setup (photographer or traveler mode)
│   └── Interest Tags (choose travel styles)
│
├── Main Tab Bar
│   ├── [1] Feed
│   ├── [2] Map Explorer
│   ├── [3] Upload
│   ├── [4] Itineraries
│   └── [5] Profile
│
├── Post Detail Screen
├── User Profile Screen
├── Search Screen
├── Notifications Screen
├── Settings Screen
└── Itinerary Builder Screen
```

---

### Screen Specifications

#### [1] Feed Screen

- **Default View:** Chronological feed of followed users + curated picks
- **Scroll Behavior:** Infinite scroll, full-width image cards
- **Card Anatomy:**
  - Full-bleed photo (aspect ratio 4:5)
  - Overlay: location pin icon + location name (bottom-left)
  - Below image: username + avatar, caption (truncated to 2 lines), like/save/comment actions
  - Expandable "Trip Info" drawer: shows shot time, season, crowd level, cost estimate
- **Filter Bar (sticky top):** Following | Discover | Trending | Seasonal
- **No algorithmic ranking by default.** Chronological first; Discover tab uses curated + engagement signals.

#### [2] Map Explorer Screen

- **Hero:** Full-screen Mapbox dark map as primary UI
- **Photo Pins:** Cluster at zoom-out; individual pins at zoom-in
- **Pin Tap:** Shows photo thumbnail card anchored to pin
- **Card Tap:** Opens Post Detail
- **Filter Drawer (slide up):**
  - Filter by season, time of day, accessibility, cost range
  - Filter by gear type (show only drone shots, etc.)
- **Location Search Bar:** Autocomplete search by city, country, region
- **Radius Search:** "Within 50km of me"
- **My Saved Places toggle:** Shows saved posts on map

#### [3] Upload Screen

- **Step 1 — Photo Selection:** Camera roll or camera. Multiple image select (up to 5 per post — gallery mode)
- **Step 2 — EXIF Preview:** Auto-extracted camera/lens/settings displayed. User can correct or hide any field.
- **Step 3 — Location Pin:** Map shown, auto-detected from EXIF GPS. User drags pin to adjust.
- **Step 4 — Trip Details:**
  - Location name (auto + editable)
  - Best time of day (dropdown)
  - Best season (multi-select)
  - Crowd level (Low / Moderate / High)
  - Accessibility rating
  - Estimated cost (optional)
  - Permit required toggle + notes
- **Step 5 — Caption + Tags:** Caption field, tag people, add hashtag-style location tags
- **Step 6 — Gear Tags:** Add camera body, lenses, accessories with optional affiliate links
- **Post / Save Draft options**

#### [4] Itinerary Builder Screen

- **My Itineraries list:** Cards showing cover image, title, duration, stop count
- **New Itinerary flow:**
  - Name + description
  - Add stops: search Velor Nuit posts or saved posts
  - Drag to reorder stops
  - Assign stops to days
  - Add personal notes per stop
  - Set public/private
- **Itinerary Detail View:**
  - Map with route polyline connecting stops
  - Stop cards in scrollable list beneath map
  - Export as PDF or share link
  - "Save to my itineraries" button for other users' public itineraries

#### [5] Profile Screen

- **Header:** Cover photo (blurred) + avatar, name, username, location, bio, follower/following counts, website
- **Photographer badge:** Shown if `is_photographer = true`
- **Grid View (default):** 3-col photo grid
- **Map View toggle:** All their posts plotted on map
- **Collections tab:** User's saved collections
- **Itineraries tab:** User's public itineraries
- **Edit Profile button (own profile)**
- **Follow / Message button (others)**

#### Post Detail Screen

- **Full image (pinch to zoom)**
- **Below image:**
  - Location name + map mini-preview (tappable → opens Map Explorer at that pin)
  - "Trip Info" section: shot time, best season, crowd level, cost, permit info
  - "Camera Info" section: make/model, lens, focal length, aperture, ISO, shutter
  - "Gear Used" section: tagged gear with affiliate links
  - Caption full text
  - Tags / mentions
  - Comments section
- **Action bar:** Like, Save to Collection, Share, Report

---

## 6. Feature Modules

### Module 1: EXIF Extraction Pipeline

**Trigger:** Photo uploaded via mobile or web.

**Process:**
1. Image received → stored in S3 (original)
2. Celery task triggered: `extract_exif`
3. Read EXIF using `exifread` Python library
4. Extract: GPS lat/lng, shot datetime, camera make/model, lens, focal length, aperture, ISO, shutter speed
5. Store extracted data in `posts` table
6. Generate Cloudinary-hosted transforms: thumb (400px), standard (1080px), full (2160px)
7. Return extracted data to client for user review/correction before final publish

### Module 2: Map Intelligence

**Geo-indexing:** Every post with lat/lng gets a PostGIS `GEOGRAPHY(POINT)` stored. This enables:
- Bounding-box queries (all posts within a viewport)
- Radius queries (all posts within Xkm of a point)
- Clustering at zoom levels

**Mapbox Integration:**
- Dark map style: `mapbox://styles/mapbox/dark-v11` (customized with brand tokens)
- Custom marker SVGs for cluster vs. single pin
- Supercluster library for client-side clustering

### Module 3: Feed Assembly

**Following Feed:** Simple reverse-chronological query of posts from followed user IDs. Cached in Redis per user, invalidated on new post from followed user.

**Discover Feed:** Scoring formula:
```
score = (like_velocity * 0.4) + (save_velocity * 0.35) + (comment_velocity * 0.15) + (freshness_decay * 0.10)
```
No black-box ML at launch. Transparent, rule-based ranking. ML can be added in v2.

### Module 4: Itinerary Builder

- User selects any posts (theirs or others) as itinerary stops
- Stops have: order, day assignment, personal notes, linked post
- Mapbox Directions API used to generate route polylines between stops (driving/walking)
- PDF export via `reportlab` Python library
- Public itineraries have shareable URLs with OG meta tags for social sharing

### Module 5: Search

**Elasticsearch indices:**
- `posts` index: caption text, location name, city, country, tags, camera model
- `users` index: username, full name, bio, location

**Search types:**
- Full-text search on caption + location
- Geo-bounding-box search
- Filtered search (by season, gear, accessibility, cost range)
- Autocomplete on location names + usernames

### Module 6: Notifications

**Types:** like, comment, reply, follow, mention, post featured by editors

**Delivery channels:**
- In-app (real-time via WebSocket)
- Push (Firebase FCM → iOS APNs + Android)
- Email digest (weekly, via AWS SES) — opt-in only

**Aggregation:** "3 people liked your photo" — grouped within a 15-minute window per notification type per post.

### Module 7: Content Moderation

**Auto-moderation:** AWS Rekognition for explicit content detection on every upload. If confidence > 90%, auto-reject + flag for review.

**Human moderation queue:** Flagged content + user reports go to moderation dashboard. Moderators can: approve, reject, warn user, suspend account.

**Appeals:** Rejected posts can be appealed once. Appeal reviewed within 48 hours.

---

## 7. API Design

Base URL: `https://api.velornuit.com/v1`

### Authentication Endpoints

| Method | Path | Description |
|---|---|---|
| POST | `/auth/register` | Create account (email/password) |
| POST | `/auth/login` | Login, returns JWT access + refresh tokens |
| POST | `/auth/refresh` | Refresh access token |
| POST | `/auth/logout` | Invalidate refresh token |
| POST | `/auth/oauth/google` | OAuth via Google |
| POST | `/auth/oauth/apple` | OAuth via Apple |
| POST | `/auth/forgot-password` | Send password reset email |
| POST | `/auth/reset-password` | Reset password with token |

### Post Endpoints

| Method | Path | Description |
|---|---|---|
| GET | `/posts` | Feed posts (query: type=following/discover) |
| POST | `/posts` | Create post (multipart/form-data) |
| GET | `/posts/{id}` | Get single post detail |
| PUT | `/posts/{id}` | Update post metadata |
| DELETE | `/posts/{id}` | Soft delete post |
| POST | `/posts/{id}/like` | Like/unlike toggle |
| POST | `/posts/{id}/save` | Save/unsave toggle |
| GET | `/posts/{id}/comments` | Get comments |
| POST | `/posts/{id}/comments` | Add comment |
| DELETE | `/posts/{id}/comments/{cid}` | Delete comment |
| POST | `/posts/{id}/report` | Report post |

### Map Endpoints

| Method | Path | Description |
|---|---|---|
| GET | `/map/posts` | Posts within bounding box (`?bbox=sw_lng,sw_lat,ne_lng,ne_lat`) |
| GET | `/map/posts/nearby` | Posts within radius (`?lat=&lng=&radius_km=`) |
| GET | `/map/clusters` | Clustered post counts per zoom tile |

### User Endpoints

| Method | Path | Description |
|---|---|---|
| GET | `/users/{username}` | Public profile |
| PUT | `/users/me` | Update own profile |
| GET | `/users/me/feed` | Own following feed |
| POST | `/users/{id}/follow` | Follow/unfollow toggle |
| GET | `/users/{id}/followers` | Followers list |
| GET | `/users/{id}/following` | Following list |
| GET | `/users/{id}/posts` | User's posts (grid) |

### Search Endpoints

| Method | Path | Description |
|---|---|---|
| GET | `/search` | Unified search (`?q=&type=posts/users/locations`) |
| GET | `/search/autocomplete` | Autocomplete for location/username |

### Itinerary Endpoints

| Method | Path | Description |
|---|---|---|
| GET | `/itineraries` | My itineraries |
| POST | `/itineraries` | Create itinerary |
| GET | `/itineraries/{id}` | Get itinerary detail |
| PUT | `/itineraries/{id}` | Update itinerary |
| DELETE | `/itineraries/{id}` | Delete itinerary |
| POST | `/itineraries/{id}/stops` | Add stop |
| PUT | `/itineraries/{id}/stops/{sid}` | Update stop |
| DELETE | `/itineraries/{id}/stops/{sid}` | Remove stop |
| GET | `/itineraries/{id}/export/pdf` | Export itinerary as PDF |
| POST | `/itineraries/{id}/save` | Save another user's itinerary |

---

## 8. Integrations

### Mapbox

- **Purpose:** Map rendering, geocoding, directions
- **SDKs:** `mapbox-gl` (web), `@rnmapbox/maps` (React Native)
- **Features used:**
  - Dark map tiles
  - Geocoding API (location name → lat/lng)
  - Reverse Geocoding (lat/lng → location name)
  - Directions API (itinerary route polylines)
- **Environment Variables:** `MAPBOX_PUBLIC_TOKEN`, `MAPBOX_SECRET_TOKEN`

### Cloudinary

- **Purpose:** Image storage, optimization, transformation
- **Upload flow:** Server signs upload → client uploads directly to Cloudinary → URL stored in DB
- **Transformations:** Auto-format (WebP/AVIF), lazy loading, responsive sizes (400/1080/2160px)
- **Environment Variables:** `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`

### AWS S3

- **Purpose:** Store original uncompressed photos (archival)
- **Bucket:** `velornuit-originals` (private, versioned)
- **Access:** Signed URLs for internal access only. Users always served Cloudinary URLs.

### Firebase Cloud Messaging (FCM)

- **Purpose:** Push notifications to iOS and Android
- **Flow:** Backend sends to FCM → FCM routes to APNs (iOS) or FCM Direct (Android)
- **Environment Variables:** `FIREBASE_SERVER_KEY`, `FIREBASE_PROJECT_ID`

### AWS SES

- **Purpose:** Transactional email (registration, password reset, weekly digest)
- **Templates:** Stored as SES templates. Rendered server-side.
- **Sending domain:** `notifications@velornuit.com`

### AWS Rekognition

- **Purpose:** Automatic NSFW content moderation on upload
- **Integration:** Called synchronously within EXIF extraction Celery task
- **Response:** Confidence score for explicit/suggestive labels. Threshold: 90% → auto-reject.

### Google OAuth + Apple Sign-In

- **Google:** OAuth 2.0 via `google-auth` Python library. Web + Mobile.
- **Apple:** Sign In with Apple via Apple's JS SDK (web) + `expo-apple-authentication` (mobile).

### Stripe (Phase 2)

- **Purpose:** Creator subscriptions, tip payments, premium plans
- **Integration:** Stripe Billing + Connect for creator payouts
- **Deferred:** Implemented in Sprint 5+

---

## 9. Authentication & Security

### JWT Strategy

- **Access Token:** 15-minute expiry. Stored in memory (not localStorage).
- **Refresh Token:** 30-day expiry. Stored in HttpOnly cookie (web) / Keychain (mobile).
- **Rotation:** New refresh token issued on every use. Old one invalidated.
- **Blacklist:** Refresh tokens stored in Redis. Logout invalidates immediately.

### Password Security

- **Hashing:** `bcrypt` with cost factor 12
- **Requirements:** Minimum 8 characters, at least 1 uppercase, 1 number

### API Security

- **Rate Limiting:** Per IP and per user via Redis. Limits:
  - Auth endpoints: 10 requests/minute
  - Post creation: 20 posts/hour per user
  - General API: 300 requests/minute per user
- **CORS:** Allowed origins: `velornuit.com`, `app.velornuit.com`, `localhost:3000` (dev only)
- **Input Validation:** Pydantic models on all FastAPI request bodies
- **SQL Injection:** SQLAlchemy ORM — no raw string queries
- **File Uploads:** MIME type validation, max file size 50MB, image-only (jpg, png, heic, webp)

### Privacy

- **EXIF GPS stripping on client before S3 upload (optional user setting):** "Share location" toggle
- **Data export:** Users can request full data export (GDPR compliance)
- **Account deletion:** Soft-delete with 30-day recovery window, then hard purge

---

## 10. Workflow Diagrams

### Photo Upload Workflow

```
User selects photo
       │
       ▼
Client reads EXIF locally (exifr.js)
       │
       ▼
Display EXIF preview to user (editable)
       │
       ▼
User fills trip details → taps "Post"
       │
       ▼
Client requests signed Cloudinary upload URL from API
       │
       ▼
Client uploads image directly to Cloudinary
       │
       ▼
Client sends POST /posts with:
  { cloudinary_url, exif_data, location, trip_details, gear_tags }
       │
       ▼
API stores post record in PostgreSQL (status: pending_moderation)
       │
       ▼
Celery task queued: [aws_rekognition_check]
       │
       ├──► NSFW detected (>90%) → status: rejected → notify user
       │
       └──► Clean → status: approved → published to feeds
                  → PostGIS geo_point indexed
                  → Elasticsearch indexed
                  → Followers notified (Celery task)
```

### Map Discovery Workflow

```
User opens Map Explorer
       │
       ▼
App requests current device location (with permission)
       │
       ▼
Mapbox map loads centered on user location
       │
       ▼
API call: GET /map/posts?bbox={viewport bounding box}
       │
       ▼
PostGIS query: ST_Within(geo_point, ST_MakeEnvelope(...))
       │
       ▼
Return up to 200 post pins (clustered server-side if >200)
       │
       ▼
Pins rendered on map as custom SVG markers
       │
       ▼
User taps pin → photo card appears
       │
       ▼
User taps card → Post Detail Screen loads
```

### Itinerary Build Workflow

```
User taps "New Itinerary"
       │
       ▼
Set title + description
       │
       ▼
Add stops (search posts, browse map, or from saved posts)
       │
       ▼
Drag to reorder stops
       │
       ▼
Assign stops to days (optional)
       │
       ▼
Add personal notes per stop
       │
       ▼
Set public/private → Save
       │
       ▼
Mapbox Directions API called to generate route polyline
       │
       ▼
Itinerary stored in DB
       │
       ▼
Share link generated (OG meta = cover image + title + stop count)
       │
       ▼
Public itineraries → indexed in Elasticsearch for discovery
```

---

## 11. Sprint Cycles

> **Methodology:** Agile Scrum. 2-week sprints. Sprints 1–4 = MVP. Sprints 5–8 = Growth Features. Sprints 9–10 = Scale & Monetization.

---

### Sprint 1 — Foundation (Weeks 1–2)

**Goal:** Working repo, CI/CD pipeline, auth system, database up.

**Tasks:**

| # | Task | Owner | Priority |
|---|---|---|---|
| 1.1 | Initialize monorepo (Next.js + React Native + FastAPI) | Backend | P0 |
| 1.2 | Configure GitHub Actions CI/CD pipeline | DevOps | P0 |
| 1.3 | Set up PostgreSQL + PostGIS on AWS RDS | Backend | P0 |
| 1.4 | Set up Redis instance | Backend | P0 |
| 1.5 | Implement user registration (email/password) | Backend | P0 |
| 1.6 | Implement JWT auth (access + refresh token flow) | Backend | P0 |
| 1.7 | Implement Google OAuth | Backend | P1 |
| 1.8 | Implement Apple Sign-In | Backend | P1 |
| 1.9 | Build Onboarding screens (Splash, Sign Up, Login) | Frontend | P0 |
| 1.10 | Set up Cloudinary account + S3 bucket | DevOps | P0 |
| 1.11 | Design system tokens in Tailwind/NativeWind (colors, typography) | Frontend | P1 |
| 1.12 | Set up Sentry error tracking + Datadog APM | DevOps | P2 |

**Definition of Done:** User can register, login, and receive JWT. Env deployed to staging.

---

### Sprint 2 — Core Post System (Weeks 3–4)

**Goal:** Users can upload photos, extract EXIF, view posts.

**Tasks:**

| # | Task | Owner | Priority |
|---|---|---|---|
| 2.1 | Build photo upload API (POST /posts) with Cloudinary signed URL flow | Backend | P0 |
| 2.2 | Implement EXIF extraction pipeline (Celery + exifread) | Backend | P0 |
| 2.3 | Implement AWS Rekognition content moderation task | Backend | P0 |
| 2.4 | Build Upload screen (Steps 1–6 UX flow) | Frontend | P0 |
| 2.5 | Build client-side EXIF reading (exifr.js) | Frontend | P0 |
| 2.6 | Build Post Detail screen | Frontend | P0 |
| 2.7 | Build Feed screen (following + discover tabs) | Frontend | P0 |
| 2.8 | Implement like / unlike API + optimistic UI | Backend + Frontend | P0 |
| 2.9 | Implement save to collection API | Backend | P1 |
| 2.10 | Implement comments API + comment UI | Backend + Frontend | P1 |
| 2.11 | Implement PostGIS geo_point indexing on post save | Backend | P0 |
| 2.12 | Build basic Profile screen (own profile only) | Frontend | P1 |

**Definition of Done:** User can upload a photo with EXIF + location data, see it in feed, like and comment on posts.

---

### Sprint 3 — Map Explorer (Weeks 5–6)

**Goal:** Full map discovery feature functional.

**Tasks:**

| # | Task | Owner | Priority |
|---|---|---|---|
| 3.1 | Integrate Mapbox GL (web) + RNMapbox (mobile) | Frontend | P0 |
| 3.2 | Apply dark map style + brand color tokens to map | Frontend | P0 |
| 3.3 | Build GET /map/posts bounding-box API endpoint | Backend | P0 |
| 3.4 | Build GET /map/posts/nearby radius endpoint | Backend | P0 |
| 3.5 | Build server-side clustering for map pins | Backend | P1 |
| 3.6 | Build client-side pin rendering + cluster markers | Frontend | P0 |
| 3.7 | Build pin tap → photo card → post detail flow | Frontend | P0 |
| 3.8 | Build map filter drawer (season, time of day, accessibility) | Frontend | P1 |
| 3.9 | Implement location autocomplete search bar on map | Frontend | P1 |
| 3.10 | Integrate Mapbox Geocoding API for location name resolution | Backend | P1 |
| 3.11 | "Saved places" map toggle on Profile Map View | Frontend | P2 |

**Definition of Done:** Users can explore the map, filter by attributes, and navigate to post detail from a pin tap.

---

### Sprint 4 — Social Graph + Notifications (Weeks 7–8)

**Goal:** Follow system, user profiles, push notifications functional.

**Tasks:**

| # | Task | Owner | Priority |
|---|---|---|---|
| 4.1 | Build follow / unfollow API | Backend | P0 |
| 4.2 | Build followers / following list screens | Frontend | P0 |
| 4.3 | Build public user profile screen | Frontend | P0 |
| 4.4 | Rebuild feed to use following graph for following tab | Backend | P0 |
| 4.5 | Set up Firebase FCM + device token registration | Backend + Frontend | P0 |
| 4.6 | Implement notification dispatch (Celery tasks for like, comment, follow) | Backend | P0 |
| 4.7 | Build Notifications screen (in-app) | Frontend | P0 |
| 4.8 | Implement notification aggregation (group within 15min window) | Backend | P1 |
| 4.9 | Build Search screen (posts + users) | Frontend | P0 |
| 4.10 | Set up Elasticsearch indices for posts + users | Backend | P0 |
| 4.11 | Implement full-text + geo search API | Backend | P0 |
| 4.12 | Implement location autocomplete for search | Backend | P1 |

**Definition of Done:** Full social graph working. Push notifications delivered. Search returns relevant results.

---

### Sprint 5 — Itinerary Builder (Weeks 9–10)

**Goal:** Itinerary creation, map routing, and sharing.

**Tasks:**

| # | Task | Owner | Priority |
|---|---|---|---|
| 5.1 | Build itinerary CRUD APIs | Backend | P0 |
| 5.2 | Build itinerary stops CRUD APIs | Backend | P0 |
| 5.3 | Integrate Mapbox Directions API for route polylines | Backend | P0 |
| 5.4 | Build Itinerary Builder screen (stops management, day assignment) | Frontend | P0 |
| 5.5 | Build drag-to-reorder stops UI | Frontend | P0 |
| 5.6 | Build Itinerary Detail screen with map + stop list | Frontend | P0 |
| 5.7 | Build PDF export (reportlab server-side) | Backend | P1 |
| 5.8 | Implement public itinerary share link with OG tags | Backend + Frontend | P1 |
| 5.9 | Build "Save this itinerary" for other users' public itineraries | Frontend | P1 |
| 5.10 | Index public itineraries in Elasticsearch for discovery | Backend | P2 |

**Definition of Done:** Users can build, save, share, and export itineraries with connected route maps.

---

### Sprint 6 — Creator Tools & Collections (Weeks 11–12)

**Goal:** Gear tagging, affiliate links, collections, creator profile enhancements.

**Tasks:**

| # | Task | Owner | Priority |
|---|---|---|---|
| 6.1 | Build gear tag API (create, update, delete per post) | Backend | P0 |
| 6.2 | Build gear tag UI on upload flow (Step 6) and post detail | Frontend | P0 |
| 6.3 | Affiliate link integration for gear tags | Backend + Frontend | P1 |
| 6.4 | Build Collections API (create, add/remove posts, public/private) | Backend | P0 |
| 6.5 | Build Collections UI on Profile screen | Frontend | P0 |
| 6.6 | Build photographer badge + verification request flow | Backend + Frontend | P1 |
| 6.7 | Build creator analytics dashboard (views, likes, saves trends) | Backend + Frontend | P2 |
| 6.8 | Weekly email digest (AWS SES) | Backend | P2 |

**Definition of Done:** Photographers can tag gear with affiliate links. Collections are fully functional. Creator analytics visible.

---

### Sprint 7 — Quality, Performance & Moderation (Weeks 13–14)

**Goal:** Harden the platform for real users. Performance tuning, moderation tools.

**Tasks:**

| # | Task | Owner | Priority |
|---|---|---|---|
| 7.1 | Build internal moderation dashboard (approve/reject/warn) | Backend + Frontend | P0 |
| 7.2 | Build user appeals flow | Backend + Frontend | P0 |
| 7.3 | Implement Redis feed caching with proper invalidation | Backend | P0 |
| 7.4 | Implement CDN caching headers for Cloudinary assets | DevOps | P0 |
| 7.5 | Add database query optimization (EXPLAIN ANALYZE on slow queries) | Backend | P0 |
| 7.6 | Add pagination to all list endpoints (cursor-based) | Backend | P0 |
| 7.7 | Add rate limiting middleware to all API routes | Backend | P0 |
| 7.8 | Build user report flow (report post / report user) | Frontend + Backend | P1 |
| 7.9 | Accessibility audit (WCAG 2.1 AA compliance on web) | Frontend | P1 |
| 7.10 | Full Sentry error coverage + alert rules | DevOps | P1 |
| 7.11 | Load testing (k6) — target: 500 concurrent users | QA | P1 |

**Definition of Done:** Platform passes load test. Moderation queue operational. No P0 bugs open.

---

### Sprint 8 — Beta Launch Prep (Weeks 15–16)

**Goal:** Closed beta with 500 seed users. App Store + Play Store submission.

**Tasks:**

| # | Task | Owner | Priority |
|---|---|---|---|
| 8.1 | iOS App Store submission (TestFlight first) | Frontend | P0 |
| 8.2 | Google Play Store submission (internal testing track) | Frontend | P0 |
| 8.3 | Set up production environment (separate from staging) | DevOps | P0 |
| 8.4 | Implement invite-only beta access code system | Backend + Frontend | P0 |
| 8.5 | Build landing page (velornuit.com) with waitlist form | Frontend | P0 |
| 8.6 | Onboard 20 seed photographers (manual invites) | Product | P0 |
| 8.7 | Set up customer support channel (Intercom or Linear) | Product | P1 |
| 8.8 | Build basic admin panel (user management, feature toggles) | Backend + Frontend | P1 |
| 8.9 | GDPR compliance checklist + data export endpoint | Backend | P1 |
| 8.10 | Privacy policy + Terms of service (legal review) | Legal | P0 |

**Definition of Done:** TestFlight + Play internal testing live. 20 seed users actively posting. Waitlist collecting signups.

---

### Sprint 9 — Growth Features (Weeks 17–18)

**Goal:** Features that drive retention and organic growth.

**Tasks:**

| # | Task | Owner | Priority |
|---|---|---|---|
| 9.1 | "Featured Shots" editorial section (curated by Velor Nuit team) | Backend + Frontend | P0 |
| 9.2 | Weekly "Best Shots" email newsletter | Backend | P1 |
| 9.3 | OG image generation for shared posts (social cards) | Backend | P0 |
| 9.4 | Deep links (app → post/profile/itinerary on web) | Frontend | P0 |
| 9.5 | User-to-user direct messaging (Phase 1 — text only) | Backend + Frontend | P1 |
| 9.6 | Location pages (aggregated view of all posts in a city/region) | Backend + Frontend | P1 |
| 9.7 | "Trending locations this week" module on Discover tab | Backend | P2 |
| 9.8 | Referral system (invite friends, unlock early features) | Backend + Frontend | P2 |

---

### Sprint 10 — Monetization (Weeks 19–20)

**Goal:** First revenue streams live.

**Tasks:**

| # | Task | Owner | Priority |
|---|---|---|---|
| 10.1 | Integrate Stripe (Billing + Connect) | Backend | P0 |
| 10.2 | Creator subscription tier (fans pay monthly to access exclusive content) | Backend + Frontend | P0 |
| 10.3 | Tip / one-time payment to creators | Backend + Frontend | P1 |
| 10.4 | Premium plan for travelers (Velor Nuit Pro — advanced search, offline itineraries) | Backend + Frontend | P1 |
| 10.5 | Print shop integration (Printful or Gelato) — sell prints from profile | Backend + Frontend | P2 |
| 10.6 | Creator payout dashboard (Stripe Connect) | Backend + Frontend | P0 |
| 10.7 | Revenue analytics for internal team | Backend | P1 |

---

## 12. Non-Functional Requirements

| Requirement | Target |
|---|---|
| API response time (p95) | < 200ms |
| Image load time (first paint) | < 1.5s on 4G |
| Uptime SLA | 99.9% |
| Map pin render time | < 500ms for 200 pins |
| Push notification delivery | < 5 seconds |
| Max image upload size | 50MB |
| Supported image formats | JPG, PNG, HEIC, WebP |
| Mobile OS support | iOS 15+, Android 10+ |
| Web browser support | Chrome 90+, Safari 14+, Firefox 88+, Edge 90+ |
| GDPR compliance | Full (EU users) |
| CCPA compliance | Full (California users) |

---

## 13. Deployment & DevOps

### Environments

| Environment | URL | Purpose |
|---|---|---|
| Development | `localhost:3000` / `localhost:8000` | Local dev |
| Staging | `staging.velornuit.com` | QA + PR previews |
| Production | `velornuit.com` / `api.velornuit.com` | Live |

### CI/CD Pipeline (GitHub Actions)

```
Push to feature branch
       │
       ▼
Run: Lint + Type check + Unit tests
       │
       ▼
PR opened → Deploy preview to staging (Vercel / ECS task)
       │
       ▼
PR merged to main → Run integration tests
       │
       ▼
Staging deploy auto-triggered
       │
       ▼
Manual approval gate
       │
       ▼
Production deploy (blue/green via ECS)
```

### Secrets Management

All secrets stored in **AWS Secrets Manager**. Injected as environment variables at container startup. Never hardcoded. Never in `.env` files committed to Git.

### Backup Policy

- **PostgreSQL:** Daily automated snapshots (AWS RDS), retained 30 days. Point-in-time recovery enabled.
- **S3:** Versioning enabled on originals bucket. Cross-region replication to `eu-west-1`.
- **Redis:** Persistence (AOF) enabled. Snapshots every 6 hours.

### Monitoring & Alerting

- **Datadog APM:** Trace every API request. Alert if p95 > 500ms.
- **Sentry:** Exception tracking on all services. Alert on new error types.
- **Uptime:** Pingdom checks every 60 seconds on all public endpoints.
- **On-call rotation:** PagerDuty integration. Escalation after 10 minutes silence.

---

*End of Velor Nuit Product Specification v1.0.0*

*This document is the single source of truth for agent-driven development. All implementation decisions should refer back to this spec. Deviations must be documented as ADRs (Architecture Decision Records) in the `/docs/adr` directory of the repository.*
