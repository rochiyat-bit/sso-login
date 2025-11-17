# SSO Login System - Production Ready

Sistem SSO (Single Sign-On) yang production-ready dengan Google OAuth dan manajemen multi-repository.

## 🚀 Fitur Utama

- ✅ **Autentikasi Google OAuth 2.0** - Login secure dengan akun Google
- ✅ **Multi-Repository Management** - Link dan kelola multiple repositories
- ✅ **Session Management** - Track dan kelola sesi login aktif
- ✅ **Audit Logging** - Log semua aktivitas user untuk keamanan
- ✅ **Production-Ready Security** - CSRF protection, rate limiting, helmet, dll
- ✅ **Modern Tech Stack** - TypeScript, React, Express, PostgreSQL
- ✅ **RESTful API** - API yang clean dan well-documented
- ✅ **Responsive UI** - Interface yang mobile-friendly dengan Tailwind CSS

## 📋 Tech Stack

### Backend
- **Node.js** + **Express.js** - Server framework
- **TypeScript** - Type safety
- **PostgreSQL** - Database
- **Passport.js** - Authentication
- **JWT** - Token-based auth
- **Helmet** - Security headers
- **Rate Limiting** - DDoS protection

### Frontend
- **React 18** - UI framework
- **TypeScript** - Type safety
- **Vite** - Build tool
- **Tailwind CSS** - Styling
- **Zustand** - State management
- **Axios** - HTTP client
- **React Router** - Routing

## 🏗️ Arsitektur Sistem

```
┌─────────────────────────────────────────────────────────────┐
│                         CLIENT LAYER                         │
│  ┌────────────┐  ┌────────────┐  ┌────────────┐            │
│  │   Login    │  │ Dashboard  │  │   Profile  │            │
│  │    Page    │  │    Page    │  │    Page    │            │
│  └────────────┘  └────────────┘  └────────────┘            │
│         React + TypeScript + Tailwind CSS                    │
└─────────────────────────────────────────────────────────────┘
                            ↕ HTTPS
┌─────────────────────────────────────────────────────────────┐
│                      APPLICATION LAYER                       │
│  ┌──────────────────────────────────────────────────────┐   │
│  │              Express.js API Server                    │   │
│  │  ┌──────────┐  ┌──────────┐  ┌──────────┐          │   │
│  │  │   Auth   │  │   Repo   │  │   User   │          │   │
│  │  │  Routes  │  │  Routes  │  │  Routes  │          │   │
│  │  └──────────┘  └──────────┘  └──────────┘          │   │
│  │                                                       │   │
│  │  ┌────────────────────────────────────────────────┐ │   │
│  │  │         Security Middleware Layer              │ │   │
│  │  │  - Helmet (Security Headers)                   │ │   │
│  │  │  - CORS (Cross-Origin Protection)              │ │   │
│  │  │  - Rate Limiting (DDoS Protection)             │ │   │
│  │  │  - Session Management (express-session)        │ │   │
│  │  │  - JWT Verification                            │ │   │
│  │  │  - Audit Logging                               │ │   │
│  │  └────────────────────────────────────────────────┘ │   │
│  └──────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────┘
                            ↕
┌─────────────────────────────────────────────────────────────┐
│                    AUTHENTICATION LAYER                      │
│  ┌──────────────────────────────────────────────────────┐   │
│  │              Google OAuth 2.0 Provider               │   │
│  │  ┌────────────────────────────────────────────────┐ │   │
│  │  │  1. User clicks "Sign in with Google"          │ │   │
│  │  │  2. Redirect to Google OAuth consent screen    │ │   │
│  │  │  3. User authorizes app                        │ │   │
│  │  │  4. Google returns auth code                   │ │   │
│  │  │  5. Exchange code for access token             │ │   │
│  │  │  6. Get user profile from Google               │ │   │
│  │  │  7. Create/update user in database             │ │   │
│  │  │  8. Generate JWT token                         │ │   │
│  │  │  9. Set secure cookie & redirect to dashboard  │ │   │
│  │  └────────────────────────────────────────────────┘ │   │
│  └──────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────┘
                            ↕
┌─────────────────────────────────────────────────────────────┐
│                       DATABASE LAYER                         │
│                      PostgreSQL 14+                          │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌──────────┐   │
│  │  users   │  │  repos   │  │ sessions │  │  audit   │   │
│  │  table   │  │  table   │  │  table   │  │   logs   │   │
│  └──────────┘  └──────────┘  └──────────┘  └──────────┘   │
└─────────────────────────────────────────────────────────────┘
```

## 🗄️ Database Schema

```sql
┌─────────────────────────────────────────────────────────────┐
│                         USERS TABLE                          │
├──────────────┬──────────────────────┬──────────────────────┤
│ id           │ UUID (PK)            │ Primary Key          │
│ email        │ VARCHAR(255) UNIQUE  │ User email           │
│ name         │ VARCHAR(255)         │ Display name         │
│ avatar       │ TEXT                 │ Profile picture URL  │
│ google_id    │ VARCHAR(255) UNIQUE  │ Google OAuth ID      │
│ created_at   │ TIMESTAMP            │ Account created      │
│ updated_at   │ TIMESTAMP            │ Last updated         │
│ last_login   │ TIMESTAMP            │ Last login time      │
└──────────────┴──────────────────────┴──────────────────────┘

┌─────────────────────────────────────────────────────────────┐
│                     REPOSITORIES TABLE                       │
├──────────────┬──────────────────────┬──────────────────────┤
│ id           │ UUID (PK)            │ Primary Key          │
│ user_id      │ UUID (FK)            │ References users     │
│ name         │ VARCHAR(255)         │ Repository name      │
│ url          │ TEXT                 │ Repository URL       │
│ description  │ TEXT                 │ Description          │
│ is_active    │ BOOLEAN              │ Active status        │
│ created_at   │ TIMESTAMP            │ Created time         │
│ updated_at   │ TIMESTAMP            │ Last updated         │
└──────────────┴──────────────────────┴──────────────────────┘

┌─────────────────────────────────────────────────────────────┐
│                    USER_SESSIONS TABLE                       │
├──────────────┬──────────────────────┬──────────────────────┤
│ id           │ UUID (PK)            │ Primary Key          │
│ user_id      │ UUID (FK)            │ References users     │
│ token_hash   │ VARCHAR(255)         │ JWT token hash       │
│ expires_at   │ TIMESTAMP            │ Expiry time          │
│ ip_address   │ INET                 │ Client IP            │
│ user_agent   │ TEXT                 │ Browser info         │
│ created_at   │ TIMESTAMP            │ Session created      │
└──────────────┴──────────────────────┴──────────────────────┘

┌─────────────────────────────────────────────────────────────┐
│                      AUDIT_LOGS TABLE                        │
├──────────────┬──────────────────────┬──────────────────────┤
│ id           │ UUID (PK)            │ Primary Key          │
│ user_id      │ UUID (FK)            │ References users     │
│ action       │ VARCHAR(100)         │ Action performed     │
│ resource_type│ VARCHAR(100)         │ Resource type        │
│ resource_id  │ UUID                 │ Resource ID          │
│ details      │ JSONB                │ Additional details   │
│ ip_address   │ INET                 │ Client IP            │
│ user_agent   │ TEXT                 │ Browser info         │
│ created_at   │ TIMESTAMP            │ Action timestamp     │
└──────────────┴──────────────────────┴──────────────────────┘
```

## 🔒 Security Features

1. **Google OAuth 2.0** - Secure authentication tanpa password
2. **JWT Tokens** - Stateless authentication dengan expiry
3. **Session Management** - Track semua sesi aktif
4. **CSRF Protection** - Protect against cross-site request forgery
5. **Rate Limiting** - Prevent brute force dan DDoS
6. **Helmet.js** - Security headers (HSTS, CSP, dll)
7. **CORS Protection** - Whitelist allowed origins
8. **SQL Injection Protection** - Prepared statements dengan pg
9. **XSS Protection** - Content Security Policy
10. **Audit Logging** - Track semua aktivitas user
11. **Secure Cookies** - HttpOnly, Secure, SameSite
12. **Password-less** - No password storage vulnerabilities

## 📦 Installation

### Prerequisites

- Node.js 18+ dan npm 9+
- PostgreSQL 14+
- Google OAuth credentials
- SSL certificate (untuk production)

### 1. Clone Repository

```bash
git clone <repository-url>
cd sso-login
```

### 2. Setup Google OAuth

1. Buka [Google Cloud Console](https://console.cloud.google.com/)
2. Buat project baru atau pilih existing project
3. Enable Google+ API
4. Buat OAuth 2.0 credentials:
   - Application type: Web application
   - Authorized redirect URIs: `https://yourdomain.com/api/auth/google/callback`
5. Copy Client ID dan Client Secret

### 3. Setup Database

```bash
# Login ke PostgreSQL
psql -U postgres

# Buat database
CREATE DATABASE sso_db;

# Buat user (optional)
CREATE USER sso_user WITH PASSWORD 'your_password';
GRANT ALL PRIVILEGES ON DATABASE sso_db TO sso_user;
```

### 4. Install Dependencies

```bash
# Install backend dependencies
npm install

# Install frontend dependencies
cd client
npm install
cd ..
```

### 5. Environment Configuration

```bash
# Copy environment example
cp .env.example .env
cp client/.env.example client/.env

# Edit .env dengan konfigurasi Anda
nano .env
```

**Backend `.env`:**
```env
NODE_ENV=production
PORT=3000
HOST=0.0.0.0

# Database
DATABASE_URL=postgresql://sso_user:your_password@localhost:5432/sso_db
DB_HOST=localhost
DB_PORT=5432
DB_NAME=sso_db
DB_USER=sso_user
DB_PASSWORD=your_password
DB_SSL=true

# Google OAuth
GOOGLE_CLIENT_ID=your-client-id.apps.googleusercontent.com
GOOGLE_CLIENT_SECRET=your-client-secret
GOOGLE_CALLBACK_URL=https://yourdomain.com/api/auth/google/callback

# Security
SESSION_SECRET=generate-random-string-min-32-chars
JWT_SECRET=generate-random-string-min-32-chars
JWT_EXPIRES_IN=24h

# URLs
APP_URL=https://yourdomain.com
CLIENT_URL=https://yourdomain.com
ALLOWED_ORIGINS=https://yourdomain.com,https://www.yourdomain.com

# Other
COOKIE_SECURE=true
TRUST_PROXY=true
```

**Frontend `client/.env`:**
```env
VITE_API_URL=https://yourdomain.com
VITE_APP_NAME=SSO Login System
```

### 6. Run Database Migrations

```bash
npm run build
npm run migrate
```

### 7. Build Application

```bash
# Build backend
npm run build

# Build frontend
cd client
npm run build
cd ..
```

### 8. Start Application

**Development:**
```bash
npm run dev
```

**Production:**
```bash
npm start
```

## 🚀 Deployment

### Docker Deployment (Recommended)

```bash
# Build images
docker-compose build

# Start containers
docker-compose up -d

# Check logs
docker-compose logs -f
```

### Manual Deployment

1. **Setup Reverse Proxy (Nginx)**
   - Copy `nginx.conf` to `/etc/nginx/sites-available/`
   - Enable site: `ln -s /etc/nginx/sites-available/sso-login /etc/nginx/sites-enabled/`
   - Test config: `nginx -t`
   - Reload: `systemctl reload nginx`

2. **Setup SSL with Let's Encrypt**
   ```bash
   sudo certbot --nginx -d yourdomain.com
   ```

3. **Setup Process Manager (PM2)**
   ```bash
   npm install -g pm2
   pm2 start dist/server.js --name sso-api
   pm2 startup
   pm2 save
   ```

4. **Setup Firewall**
   ```bash
   ufw allow 80/tcp
   ufw allow 443/tcp
   ufw enable
   ```

## 📖 API Documentation

### Authentication Endpoints

#### `GET /api/auth/google`
Redirect ke Google OAuth consent screen

#### `GET /api/auth/google/callback`
OAuth callback endpoint (dihandle otomatis oleh Google)

#### `GET /api/auth/me`
Get informasi user yang sedang login
- **Auth:** Required
- **Response:**
```json
{
  "success": true,
  "data": {
    "id": "uuid",
    "email": "user@example.com",
    "name": "User Name",
    "avatar": "https://..."
  }
}
```

#### `POST /api/auth/logout`
Logout dan hapus session
- **Auth:** Required

### Repository Endpoints

#### `GET /api/repositories`
Get semua repositories user
- **Auth:** Required
- **Response:**
```json
{
  "success": true,
  "data": [...],
  "count": 5
}
```

#### `POST /api/repositories`
Create repository baru
- **Auth:** Required
- **Body:**
```json
{
  "name": "My Repo",
  "url": "https://github.com/user/repo",
  "description": "Description"
}
```

#### `PUT /api/repositories/:id`
Update repository
- **Auth:** Required

#### `DELETE /api/repositories/:id`
Delete repository
- **Auth:** Required

#### `PATCH /api/repositories/:id/toggle`
Toggle repository active status
- **Auth:** Required

### User Endpoints

#### `GET /api/user/profile`
Get user profile
- **Auth:** Required

#### `PUT /api/user/profile`
Update user profile
- **Auth:** Required

#### `GET /api/user/activity`
Get user activity logs
- **Auth:** Required
- **Query:** `?limit=50&offset=0`

#### `GET /api/user/sessions`
Get active sessions
- **Auth:** Required

#### `DELETE /api/user/sessions/:id`
Revoke session
- **Auth:** Required

## 🔧 Configuration

### Environment Variables

| Variable | Description | Default | Required |
|----------|-------------|---------|----------|
| `NODE_ENV` | Environment mode | development | Yes |
| `PORT` | Server port | 3000 | No |
| `DATABASE_URL` | PostgreSQL connection string | - | Yes |
| `GOOGLE_CLIENT_ID` | Google OAuth Client ID | - | Yes |
| `GOOGLE_CLIENT_SECRET` | Google OAuth Secret | - | Yes |
| `GOOGLE_CALLBACK_URL` | OAuth callback URL | - | Yes |
| `SESSION_SECRET` | Session encryption key | - | Yes |
| `JWT_SECRET` | JWT signing key | - | Yes |
| `ALLOWED_ORIGINS` | CORS allowed origins | - | Yes |

### Security Best Practices

1. **Generate Strong Secrets:**
   ```bash
   # Generate random 32-byte string
   node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
   ```

2. **Use HTTPS in Production:**
   - Always set `COOKIE_SECURE=true`
   - Use SSL certificate (Let's Encrypt recommended)

3. **Database Security:**
   - Use strong password
   - Enable SSL connection
   - Restrict network access

4. **Regular Updates:**
   ```bash
   npm audit
   npm update
   ```

## 🧪 Testing

```bash
# Run tests
npm test

# Run with coverage
npm run test:coverage
```

## 📊 Monitoring

### Health Check
```bash
curl https://yourdomain.com/health
```

Response:
```json
{
  "status": "ok",
  "timestamp": "2024-01-01T00:00:00.000Z",
  "database": "connected",
  "uptime": 12345
}
```

### Logs

**Development:**
```bash
npm run dev
```

**Production (PM2):**
```bash
pm2 logs sso-api
pm2 monit
```

**Docker:**
```bash
docker-compose logs -f app
```

## 🐛 Troubleshooting

### Database Connection Error
```bash
# Check PostgreSQL status
systemctl status postgresql

# Test connection
psql -U sso_user -d sso_db -h localhost
```

### OAuth Redirect Error
- Pastikan `GOOGLE_CALLBACK_URL` sesuai dengan Google Console
- Check whitelist di Google Cloud Console
- Verify `ALLOWED_ORIGINS` di .env

### Port Already in Use
```bash
# Check process using port
lsof -i :3000

# Kill process
kill -9 <PID>
```

## 📝 License

MIT License - see LICENSE file

## 👥 Support

Untuk pertanyaan dan support:
- Create issue di GitHub
- Email: support@yourdomain.com

## 🎯 Roadmap

- [ ] Multi-factor authentication (MFA)
- [ ] Additional OAuth providers (GitHub, Microsoft)
- [ ] Role-based access control (RBAC)
- [ ] API rate limiting per user
- [ ] Email notifications
- [ ] Activity export (CSV, PDF)
- [ ] Mobile app (React Native)

---

**Built with ❤️ for Production**
