# Government Exam Preparation Platform - Backend

## Setup Instructions

### 1. Install Dependencies
```bash
npm install
```

### 2. Database Setup
```bash
# Create PostgreSQL database
createdb exam_platform

# Run the schema.sql file to create tables
psql -d exam_platform -f schema.sql
```

### 3. Environment Configuration
```bash
cp .env.example .env
# Edit .env with your configuration
```

### 4. Start Development Server
```bash
npm run dev
```

### 5. Start Production Server
```bash
npm start
```

## API Documentation

### Authentication
- POST /api/auth/register - Register new user
- POST /api/auth/login - Login user
- GET /api/auth/profile - Get user profile
- PUT /api/auth/profile - Update user profile

### Questions
- POST /api/questions - Create question (Educator/Admin)
- GET /api/questions - Get all questions
- GET /api/questions/:id - Get question by ID
- PUT /api/questions/:id - Update question
- DELETE /api/questions/:id - Delete question
- PUT /api/questions/:id/approve - Approve question (Admin)

### Contests
- POST /api/contests - Create contest (Educator/Admin)
- GET /api/contests - Get all contests
- GET /api/contests/:id - Get contest by ID
- POST /api/contests/:id/register - Register for contest
- POST /api/contests/:id/start - Start contest
- POST /api/contests/:id/questions/:questionId/submit - Submit answer
- POST /api/contests/:id/submit - Submit contest
- GET /api/contests/:id/leaderboard - Get contest leaderboard

### Practice
- POST /api/practice/start - Start practice session
- POST /api/practice/:sessionId/submit - Submit practice answer
- POST /api/practice/:sessionId/end - End practice session
- GET /api/practice/history - Get practice history

### Analytics
- GET /api/analytics/dashboard - Get student dashboard
- GET /api/analytics/subject-performance - Get subject performance
- GET /api/analytics/topic-performance - Get topic performance
- GET /api/analytics/progress-trends - Get progress trends
- GET /api/analytics/contest-history - Get contest history

### Social
- POST /api/social/follow/:userId - Follow user
- DELETE /api/social/unfollow/:userId - Unfollow user
- GET /api/social/followers - Get followers
- GET /api/social/following - Get following
- POST /api/groups - Create study group
- GET /api/groups - Get all groups
- POST /api/groups/:id/join - Join group
- POST /api/forum/posts - Create forum post
- GET /api/forum/posts - Get forum posts

### Leaderboards
- GET /api/leaderboards/overall - Overall leaderboard
- GET /api/leaderboards/subject/:subjectId - Subject leaderboard
- GET /api/leaderboards/monthly - Monthly leaderboard

### Other
- GET /api/subjects - Get all subjects
- GET /api/subjects/:id/topics - Get topics by subject
- GET /api/exam-types - Get exam types
- GET /api/badges - Get all badges
- GET /api/notifications - Get notifications

## Project Structure

```
src/
├── config/
│   ├── database.js       # Database configuration
│   └── constants.js      # Application constants
├── controllers/
│   ├── authController.js
│   ├── questionController.js
│   ├── contestController.js
│   ├── practiceController.js
│   ├── analyticsController.js
│   ├── socialController.js
│   ├── notificationController.js
│   ├── leaderboardController.js
│   ├── badgeController.js
│   └── subjectController.js
├── middleware/
│   ├── auth.js           # Authentication middleware
│   ├── errorHandler.js   # Error handling
│   └── validator.js      # Request validation
├── services/
│   ├── badgeService.js   # Badge awarding logic
│   └── contestService.js # Contest management
├── jobs/
│   └── scheduler.js      # Background jobs
├── utils/
│   ├── helpers.js        # Helper functions
│   ├── emailService.js   # Email notifications
│   └── fileUpload.js     # File upload handling
└── server.js             # Main application file
```

## Security Features

- JWT authentication
- Password hashing with bcrypt
- Role-based access control
- Request validation
- Rate limiting
- SQL injection prevention
- XSS protection
- CORS configuration

## Performance Optimizations

- Database indexes
- Connection pooling
- Query optimization
- Response compression
- Caching (implement Redis for production)

## Testing

```bash
npm test
```

## Deployment

### Using Docker
```bash
docker build -t exam-platform-backend .
docker run -p 5000:5000 exam-platform-backend
```

### Using PM2
```bash
pm2 start src/server.js --name exam-platform
pm2 save
pm2 startup
```

## License
MIT
*/

// ============================================
// FILE: Dockerfile
// ============================================

/*
FROM node:18-alpine

WORKDIR /app

# Copy package files
COPY package*.json ./

# Install dependencies
RUN npm ci --only=production

# Copy application code
COPY . .

# Expose port
EXPOSE 5000

# Set environment to production
ENV NODE_ENV=production

# Start application
CMD ["node", "src/server.js"]
*/

// ============================================
// FILE: docker-compose.yml
// ============================================

/*
version: '3.8'

services:
  postgres:
    image: postgres:15-alpine
    container_name: exam_platform_db
    environment:
      POSTGRES_DB: exam_platform
      POSTGRES_USER: postgres
      POSTGRES_PASSWORD: your_password
    ports:
      - "5432:5432"
    volumes:
      - postgres_data:/var/lib/postgresql/data
      - ./schema.sql:/docker-entrypoint-initdb.d/schema.sql
    networks:
      - exam_network

  backend:
    build: .
    container_name: exam_platform_backend
    depends_on:
      - postgres
    environment:
      NODE_ENV: production
      PORT: 5000
      DB_HOST: postgres
      DB_PORT: 5432
      DB_NAME: exam_platform
      DB_USER: postgres
      DB_PASSWORD: your_password
      JWT_SECRET: your_super_secret_jwt_key
      JWT_EXPIRE: 7d
    ports:
      - "5000:5000"
    volumes:
      - ./uploads:/app/uploads
    networks:
      - exam_network

  redis:
    image: redis:7-alpine
    container_name: exam_platform_redis
    ports:
      - "6379:6379"
    networks:
      - exam_network

volumes:
  postgres_data:

networks:
  exam_network:
    driver: bridge