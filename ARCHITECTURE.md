# Arsitektur Sistem - SSO Login System

## 📐 Arsitektur Overview

Aplikasi ini menggunakan arsitektur **3-tier** modern dengan separasi yang jelas antara presentation, application, dan data layer.

```
┌─────────────────────────────────────────────────────────────┐
│                    PRESENTATION LAYER                        │
│                                                              │
│  ┌────────────────────────────────────────────────────┐    │
│  │            React SPA (Single Page App)             │    │
│  │                                                     │    │
│  │  • React 18 + TypeScript                          │    │
│  │  • Zustand (State Management)                     │    │
│  │  • React Router (Client-side Routing)            │    │
│  │  • Axios (HTTP Client)                            │    │
│  │  • Tailwind CSS (Styling)                         │    │
│  └────────────────────────────────────────────────────┘    │
│                                                              │
└──────────────────────────────────────────────────────────────┘
                            ↕ HTTPS/REST API
┌─────────────────────────────────────────────────────────────┐
│                    APPLICATION LAYER                         │
│                                                              │
│  ┌────────────────────────────────────────────────────┐    │
│  │         Express.js API Server (Node.js)            │    │
│  │                                                     │    │
│  │  ┌──────────────────────────────────────────────┐ │    │
│  │  │        ROUTING LAYER                         │ │    │
│  │  │  • /api/auth      - Authentication           │ │    │
│  │  │  • /api/repositories - Repository CRUD       │ │    │
│  │  │  • /api/user      - User profile & activity  │ │    │
│  │  └──────────────────────────────────────────────┘ │    │
│  │                                                     │    │
│  │  ┌──────────────────────────────────────────────┐ │    │
│  │  │        MIDDLEWARE LAYER                      │ │    │
│  │  │  • Helmet - Security headers                 │ │    │
│  │  │  • CORS - Cross-origin protection            │ │    │
│  │  │  • Rate Limit - DDoS prevention              │ │    │
│  │  │  • Session - Session management              │ │    │
│  │  │  • Passport - OAuth integration              │ │    │
│  │  │  • JWT Verify - Token validation             │ │    │
│  │  │  • Audit Log - Activity tracking             │ │    │
│  │  └──────────────────────────────────────────────┘ │    │
│  │                                                     │    │
│  │  ┌──────────────────────────────────────────────┐ │    │
│  │  │        BUSINESS LOGIC LAYER                  │ │    │
│  │  │  • Auth Controller                           │ │    │
│  │  │  • Repository Controller                     │ │    │
│  │  │  • User Controller                           │ │    │
│  │  └──────────────────────────────────────────────┘ │    │
│  └────────────────────────────────────────────────────┘    │
│                                                              │
└──────────────────────────────────────────────────────────────┘
                            ↕ SQL Queries
┌─────────────────────────────────────────────────────────────┐
│                       DATA LAYER                             │
│                                                              │
│  ┌────────────────────────────────────────────────────┐    │
│  │              PostgreSQL Database                    │    │
│  │                                                     │    │
│  │  • users          - User accounts                  │    │
│  │  • repositories   - Repository links               │    │
│  │  • user_sessions  - JWT session tracking           │    │
│  │  • session        - Express session store          │    │
│  │  • audit_logs     - Activity audit trail           │    │
│  └────────────────────────────────────────────────────┘    │
│                                                              │
└──────────────────────────────────────────────────────────────┘
                            ↕
┌─────────────────────────────────────────────────────────────┐
│                   EXTERNAL SERVICES                          │
│                                                              │
│  • Google OAuth 2.0 - Authentication provider               │
└──────────────────────────────────────────────────────────────┘
```

## 🔐 Authentication Flow

```
┌──────────┐                                              ┌──────────┐
│          │  1. Click "Sign in with Google"             │          │
│  Client  │─────────────────────────────────────────────>│  Server  │
│ (React)  │                                              │(Express) │
│          │                                              │          │
└──────────┘                                              └──────────┘
     │                                                          │
     │  2. Redirect to Google OAuth consent screen             │
     │<─────────────────────────────────────────────────────────┘
     │
     │                                                    ┌──────────┐
     │  3. User authorizes app                          │  Google  │
     │─────────────────────────────────────────────────>│  OAuth   │
     │                                                    │          │
     │  4. Redirect back with auth code                  │          │
     │<─────────────────────────────────────────────────│          │
     │                                                    └──────────┘
     │                                                          ↓
     │                                              ┌───────────────────┐
     │                                              │ 5. Exchange code  │
     │                                              │    for token      │
     │                                              │ 6. Get user profile│
     │                                              └───────────────────┘
     │                                                          ↓
     │                                              ┌───────────────────┐
     │                                              │ 7. Create/Update  │
     │                                              │    user in DB     │
     │                                              │ 8. Generate JWT   │
     │                                              │ 9. Store session  │
     │                                              └───────────────────┘
     │                                                          │
     │  10. Redirect to dashboard with JWT token               │
     │<─────────────────────────────────────────────────────────┘
     │
     ↓
┌──────────┐
│ Save JWT │
│ in local │
│ storage  │
└──────────┘
```

### Subsequent Requests

```
┌──────────┐                                    ┌──────────┐
│  Client  │  Request + JWT in Authorization    │  Server  │
│          │───────────────────────────────────>│          │
│          │      Bearer <token>                │          │
└──────────┘                                    └──────────┘
                                                      │
                                               ┌──────┴──────┐
                                               │ Verify JWT  │
                                               │ Check expiry│
                                               │ Get user ID │
                                               └──────┬──────┘
                                                      │
                                               ┌──────┴──────┐
                                               │ Query user  │
                                               │   from DB   │
                                               └──────┬──────┘
                                                      │
                                               ┌──────┴──────┐
                                               │ Process     │
                                               │ request     │
                                               └──────┬──────┘
                                                      │
┌──────────┐                                    ┌──────┴──────┐
│  Client  │<───────────────────────────────────│   Response  │
│          │      JSON response                 │             │
└──────────┘                                    └─────────────┘
```

## 🗃️ Database Schema Design

### Entity Relationship Diagram

```
┌─────────────────────┐
│       users         │
│─────────────────────│
│ id (PK)            │
│ email (UNIQUE)     │
│ name               │
│ avatar             │
│ google_id (UNIQUE) │
│ created_at         │
│ updated_at         │
│ last_login         │
└─────────────────────┘
          │
          │ 1
          │
          │ N
┌─────────┴───────────┐       ┌────────────────────┐
│   repositories      │       │   user_sessions    │
│─────────────────────│       │────────────────────│
│ id (PK)            │       │ id (PK)            │
│ user_id (FK)       │       │ user_id (FK)       │
│ name               │       │ token_hash         │
│ url                │       │ expires_at         │
│ description        │       │ ip_address         │
│ is_active          │       │ user_agent         │
│ created_at         │       │ created_at         │
│ updated_at         │       └────────────────────┘
└─────────────────────┘
          │
          │
┌─────────┴───────────┐
│     audit_logs      │
│─────────────────────│
│ id (PK)            │
│ user_id (FK)       │
│ action             │
│ resource_type      │
│ resource_id        │
│ details (JSONB)    │
│ ip_address         │
│ user_agent         │
│ created_at         │
└─────────────────────┘
```

### Database Indexes

```sql
-- Performance indexes
users:
  - idx_users_email (email)
  - idx_users_google_id (google_id)

repositories:
  - idx_repositories_user_id (user_id)
  - idx_repositories_is_active (is_active)

user_sessions:
  - idx_user_sessions_user_id (user_id)
  - idx_user_sessions_expires_at (expires_at)

audit_logs:
  - idx_audit_logs_user_id (user_id)
  - idx_audit_logs_created_at (created_at)

session:
  - IDX_session_expire (expire)
```

## 🔄 Request Flow

### API Request Flow

```
1. Client Request
   ↓
2. Nginx (Reverse Proxy)
   • SSL termination
   • Rate limiting
   • Load balancing
   ↓
3. Express Middleware Stack
   • Helmet (Security headers)
   • CORS (Origin validation)
   • Body parser
   • Cookie parser
   • Session middleware
   • Passport initialization
   ↓
4. Route-specific Middleware
   • Authentication check
   • JWT verification
   • User rate limiting
   • Audit logging
   ↓
5. Route Handler
   • Input validation
   • Business logic
   • Database queries
   ↓
6. Database
   • Query execution
   • Transaction management
   • Return results
   ↓
7. Response
   • Format JSON
   • Set headers
   • Send to client
```

### Example: Create Repository Request

```javascript
POST /api/repositories
Headers:
  Authorization: Bearer <jwt-token>
  Content-Type: application/json
Body:
  {
    "name": "My Repo",
    "url": "https://github.com/user/repo",
    "description": "Description"
  }

Flow:
1. Rate limiting middleware (20 req/min per user)
2. isAuthenticated middleware (verify session)
3. JWT verification (decode token, get user)
4. Audit log middleware (log CREATE_REPOSITORY action)
5. Route handler:
   a. Validate input (name, url required)
   b. Check URL format
   c. Check duplicate (user_id + url)
   d. Insert into repositories table
   e. Return created repository
6. Response:
   {
     "success": true,
     "data": { repository object },
     "message": "Repository created successfully"
   }
```

## 🛡️ Security Architecture

### Security Layers

```
┌─────────────────────────────────────────────────────────────┐
│                    NETWORK LAYER                             │
│  • Firewall (UFW)                                           │
│  • SSL/TLS encryption                                        │
│  • DDoS protection (Rate limiting)                          │
└─────────────────────────────────────────────────────────────┘
                            ↓
┌─────────────────────────────────────────────────────────────┐
│                  APPLICATION LAYER                           │
│  • Helmet.js (Security headers)                             │
│  • CORS (Origin whitelist)                                  │
│  • CSRF protection                                          │
│  • XSS protection                                           │
│  • SQL injection protection (Prepared statements)           │
└─────────────────────────────────────────────────────────────┘
                            ↓
┌─────────────────────────────────────────────────────────────┐
│               AUTHENTICATION LAYER                           │
│  • Google OAuth 2.0                                         │
│  • JWT tokens (24h expiry)                                  │
│  • Secure session management                                │
│  • Multi-session tracking                                   │
└─────────────────────────────────────────────────────────────┘
                            ↓
┌─────────────────────────────────────────────────────────────┐
│                AUTHORIZATION LAYER                           │
│  • User ownership validation                                │
│  • Resource access control                                  │
│  • Session validation                                       │
└─────────────────────────────────────────────────────────────┘
                            ↓
┌─────────────────────────────────────────────────────────────┐
│                   AUDIT LAYER                                │
│  • Action logging                                           │
│  • IP tracking                                              │
│  • User agent logging                                       │
│  • Timestamp recording                                      │
└─────────────────────────────────────────────────────────────┘
```

## 🚀 Scalability Considerations

### Horizontal Scaling

```
                  ┌─────────────┐
                  │ Load        │
Internet ────────>│ Balancer    │
                  │ (Nginx)     │
                  └─────────────┘
                         │
        ┌────────────────┼────────────────┐
        │                │                │
   ┌────▼────┐     ┌────▼────┐     ┌────▼────┐
   │ Node.js │     │ Node.js │     │ Node.js │
   │ App 1   │     │ App 2   │     │ App 3   │
   └────┬────┘     └────┬────┘     └────┬────┘
        │                │                │
        └────────────────┼────────────────┘
                         │
                  ┌──────▼──────┐
                  │ PostgreSQL  │
                  │   Cluster   │
                  │ (Primary +  │
                  │  Replicas)  │
                  └─────────────┘
```

### Caching Strategy

```
Client Request
      ↓
┌─────────────┐
│  CDN Cache  │ → Static assets (JS, CSS, images)
└─────────────┘
      ↓
┌─────────────┐
│ Redis Cache │ → Session data, frequently accessed data
└─────────────┘
      ↓
┌─────────────┐
│ Application │
└─────────────┘
      ↓
┌─────────────┐
│  Database   │
└─────────────┘
```

## 📊 Monitoring & Observability

### Monitoring Stack

```
Application Logs
      ↓
┌──────────────┐
│   PM2 Logs   │
│   Morgan     │
└──────────────┘
      ↓
┌──────────────┐
│ Log          │
│ Aggregation  │
└──────────────┘
      ↓
┌──────────────┐
│ Metrics      │
│ Dashboard    │
└──────────────┘
```

### Health Checks

1. **Application Health**: `/health` endpoint
   - Database connectivity
   - Memory usage
   - Uptime

2. **Database Health**:
   - Connection pool status
   - Query performance
   - Disk space

3. **External Services**:
   - Google OAuth availability

## 🔧 Technology Decisions

### Why PostgreSQL?
- ACID compliance for data integrity
- Strong relational data model
- JSON support for flexible data (audit logs)
- Mature ecosystem
- Excellent performance

### Why JWT?
- Stateless authentication
- Scalability (no server-side session storage)
- Mobile-friendly
- Cross-domain support

### Why React?
- Component-based architecture
- Large ecosystem
- Strong TypeScript support
- Virtual DOM performance
- React Router for SPA routing

### Why Express.js?
- Minimalist and flexible
- Large middleware ecosystem
- Easy to understand and maintain
- Good TypeScript support
- Production-proven

## 📝 Design Patterns

### Backend Patterns
- **MVC Pattern**: Separation of routes, controllers, models
- **Middleware Pattern**: Request/response pipeline
- **Repository Pattern**: Database abstraction
- **Factory Pattern**: Passport strategy creation

### Frontend Patterns
- **Component Pattern**: Reusable UI components
- **Container/Presenter**: Smart vs dumb components
- **Custom Hooks**: Reusable stateful logic
- **State Management**: Zustand for global state

---

**Arsitektur ini dirancang untuk production dengan fokus pada:**
- ✅ Security
- ✅ Scalability
- ✅ Maintainability
- ✅ Performance
- ✅ Reliability
