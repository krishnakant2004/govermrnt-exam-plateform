# Deployment Guide

## Prerequisites
- Node.js 18+ installed
- PostgreSQL 15+ database
- Redis (optional, for caching)
- Domain name and SSL certificate
- Server with at least 2GB RAM

## Step 1: Server Setup

### Install Dependencies
```bash
# Update system
sudo apt update && sudo apt upgrade -y

# Install Node.js
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt install -y nodejs

# Install PostgreSQL
sudo apt install postgresql postgresql-contrib -y

# Install Nginx (for reverse proxy)
sudo apt install nginx -y

# Install PM2 globally
sudo npm install -g pm2
```

## Step 2: Database Setup

```bash
# Switch to postgres user
sudo -u postgres psql

# Create database and user
CREATE DATABASE exam_platform;
CREATE USER exam_user WITH PASSWORD 'your_secure_password';
GRANT ALL PRIVILEGES ON DATABASE exam_platform TO exam_user;
\q

# Run schema
psql -U exam_user -d exam_platform -f schema.sql
```

## Step 3: Application Setup

```bash
# Clone repository
git clone https://github.com/yourusername/exam-platform-backend.git
cd exam-platform-backend

# Install dependencies
npm ci --production

# Create .env file
cp .env.example .env
nano .env
# Update with production values

# Test application
npm start
```

## Step 4: PM2 Configuration

```bash
# Create ecosystem file
nano ecosystem.config.js
```

Add:
```javascript
module.exports = {
  apps: [{
    name: 'exam-platform',
    script: 'src/server.js',
    instances: 'max',
    exec_mode: 'cluster',
    env: {
      NODE_ENV: 'production',
      PORT: 5000
    },
    error_file: 'logs/err.log',
    out_file: 'logs/out.log',
    log_date_format: 'YYYY-MM-DD HH:mm:ss Z'
  }]
};
```

```bash
# Start with PM2
pm2 start ecosystem.config.js

# Save PM2 configuration
pm2 save

# Setup PM2 to start on boot
pm2 startup
```

## Step 5: Nginx Configuration

```bash
# Create Nginx configuration
sudo nano /etc/nginx/sites-available/exam-platform
```

Add:
```nginx
server {
    listen 80;
    server_name api.yourdomain.com;

    location / {
        proxy_pass http://localhost:5000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
    }

    client_max_body_size 10M;
}
```

```bash
# Enable site
sudo ln -s /etc/nginx/sites-available/exam-platform /etc/nginx/sites-enabled/

# Test configuration
sudo nginx -t

# Restart Nginx
sudo systemctl restart nginx
```

## Step 6: SSL Certificate (Let's Encrypt)

```bash
# Install Certbot
sudo apt install certbot python3-certbot-nginx -y

# Obtain certificate
sudo certbot --nginx -d api.yourdomain.com

# Auto-renewal is enabled by default
sudo certbot renew --dry-run
```

## Step 7: Firewall Configuration

```bash
# Allow HTTP and HTTPS
sudo ufw allow 80/tcp
sudo ufw allow 443/tcp

# Enable firewall
sudo ufw enable
```

## Step 8: Monitoring

```bash
# Monitor PM2 processes
pm2 monit

# View logs
pm2 logs exam-platform

# Check status
pm2 status
```

## Database Backup

```bash
# Create backup script
nano backup.sh
```

Add:
```bash
#!/bin/bash
DATE=$(date +%Y%m%d_%H%M%S)
BACKUP_DIR="/var/backups/postgres"
mkdir -p $BACKUP_DIR

pg_dump -U exam_user exam_platform | gzip > $BACKUP_DIR/exam_platform_$DATE.sql.gz

# Keep only last 7 days
find $BACKUP_DIR -name "exam_platform_*.sql.gz" -mtime +7 -delete
```

```bash
# Make executable
chmod +x backup.sh

# Add to crontab for daily backup at 2 AM
crontab -e
# Add: 0 2 * * * /path/to/backup.sh
```

## Performance Optimization

### 1. Enable Compression
Already enabled in application with compression middleware.

### 2. Database Optimization
```sql
-- Create additional indexes for better performance
CREATE INDEX CONCURRENTLY idx_questions_created_at ON questions(created_at DESC);
CREATE INDEX CONCURRENTLY idx_contests_dates ON contests(start_time, end_time);
CREATE INDEX CONCURRENTLY idx_daily_perf_date ON daily_performance(date DESC);

-- Vacuum and analyze
VACUUM ANALYZE;
```

### 3. Redis Caching
```bash
# Install Redis
sudo apt install redis-server -y

# Start Redis
sudo systemctl start redis-server
sudo systemctl enable redis-server

# Add to .env
REDIS_URL=redis://localhost:6379
```

## Monitoring and Logging

### Install monitoring tools
```bash
# Install htop for process monitoring
sudo apt install htop -y

# Setup log rotation
sudo nano /etc/logrotate.d/exam-platform
```

Add:
```
/path/to/exam-platform/logs/*.log {
    daily
    missingok
    rotate 14
    compress
    delaycompress
    notifempty
    create 0640 www-data www-data
    sharedscripts
}
```

## Troubleshooting

### Check Application Status
```bash
pm2 status
pm2 logs exam-platform --lines 100
```

### Check Database Connection
```bash
psql -U exam_user -d exam_platform -c "SELECT NOW();"
```

### Check Nginx Status
```bash
sudo systemctl status nginx
sudo nginx -t
```

### Restart Services
```bash
# Restart application
pm2 restart exam-platform

# Restart Nginx
sudo systemctl restart nginx

# Restart PostgreSQL
sudo systemctl restart postgresql
```

## Security Checklist

- [ ] Change default passwords
- [ ] Enable firewall
- [ ] Install fail2ban for brute force protection
- [ ] Regular security updates
- [ ] Enable SSL/TLS
- [ ] Disable root SSH login
- [ ] Use SSH keys instead of passwords
- [ ] Regular database backups
- [ ] Monitor logs for suspicious activity
- [ ] Keep dependencies updated

## Scaling Considerations

### Horizontal Scaling
- Use load balancer (Nginx or AWS ALB)
- Run multiple application instances with PM2 cluster mode
- Use Redis for session storage
- Consider database replication

### Vertical Scaling
- Increase server resources (CPU, RAM)
- Optimize database queries
- Implement caching strategy
- Use CDN for static assets

## CI/CD Pipeline (GitHub Actions)

Create `.github/workflows/deploy.yml`:

```yaml
name: Deploy to Production

on:
  push:
    branches: [main]

jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v2
      
      - name: Deploy to server
        uses: appleboy/ssh-action@master
        with:
          host: ${{ secrets.SERVER_HOST }}
          username: ${{ secrets.SERVER_USER }}
          key: ${{ secrets.SSH_PRIVATE_KEY }}
          script: |
            cd /path/to/exam-platform-backend
            git pull origin main
            npm ci --production
            pm2 restart exam-platform
```

## Cost Estimation (AWS)

### Small Scale (< 1000 users)
- EC2 t3.medium: ~$30/month
- RDS PostgreSQL db.t3.micro: ~$15/month
- ElastiCache Redis: ~$15/month
- Total: ~$60/month

### Medium Scale (1000-10000 users)
- EC2 t3.large x2 (with load balancer): ~$120/month
- RDS PostgreSQL db.t3.medium: ~$60/month
- ElastiCache Redis: ~$25/month
- Total: ~$205/month

### Large Scale (10000+ users)
- EC2 m5.xlarge x3+: ~$500+/month
- RDS PostgreSQL db.r5.large: ~$200/month
- ElastiCache Redis: ~$50/month
- Total: ~$750+/month
*/

// ============================================
// FILE: API_DOCUMENTATION.md
// ============================================

/*
# API Documentation

Base URL: `https://api.yourdomain.com/api`

## Authentication

All authenticated endpoints require a JWT token in the Authorization header:
```
Authorization: Bearer <token>
```

## Response Format

### Success Response
```json
{
  "data": {},
  "message": "Success message"
}
```

### Error Response
```json
{
  "error": "Error message",
  "details": []
}
```

## Endpoints

### Authentication

#### Register User
```
POST /auth/register
```

**Body:**
```json
{
  "email": "user@example.com",
  "username": "username",
  "password": "password123",
  "firstName": "John",
  "lastName": "Doe",
  "role": "student"
}
```

**Response:** `201 Created`
```json
{
  "message": "Registration successful",
  "user": {
    "id": "uuid",
    "email": "user@example.com",
    "username": "username",
    "role": "student"
  },
  "token": "jwt_token",
  "refreshToken": "refresh_token"
}
```

#### Login
```
POST /auth/login
```

**Body:**
```json
{
  "email": "user@example.com",
  "password": "password123"
}
```

**Response:** `200 OK`
```json
{
  "message": "Login successful",
  "user": { ... },
  "token": "jwt_token",
  "refreshToken": "refresh_token"
}
```

#### Get Profile
```
GET /auth/profile
Headers: Authorization: Bearer <token>
```

**Response:** `200 OK`
```json
{
  "profile": {
    "id": "uuid",
    "email": "user@example.com",
    "username": "username",
    "firstName": "John",
    "lastName": "Doe",
    "role": "student",
    "totalStudyHours": 50.5,
    "practiceStreak": 7,
    "totalPoints": 1500
  }
}
```

### Questions

#### Get All Questions
```
GET /questions?page=1&limit=20&subjectId=uuid&difficulty=medium
Headers: Authorization: Bearer <token>
```

**Query Parameters:**
- `page` (optional): Page number, default 1
- `limit` (optional): Items per page, default 20
- `subjectId` (optional): Filter by subject
- `topicId` (optional): Filter by topic
- `difficulty` (optional): easy, medium, hard, expert
- `search` (optional): Search in question text

**Response:** `200 OK`
```json
{
  "questions": [
    {
      "id": "uuid",
      "questionText": "What is 2 + 2?",
      "optionA": "3",
      "optionB": "4",
      "optionC": "5",
      "optionD": "6",
      "difficulty": "easy",
      "subjectName": "Quantitative Aptitude",
      "topicName": "Arithmetic"
    }
  ],
  "pagination": {
    "page": 1,
    "limit": 20,
    "total": 100,
    "pages": 5
  }
}
```

#### Create Question
```
POST /questions
Headers: Authorization: Bearer <token>
Role: educator, admin
```

**Body:**
```json
{
  "subjectId": "uuid",
  "topicId": "uuid",
  "questionText": "What is 2 + 2?",
  "optionA": "3",
  "optionB": "4",
  "optionC": "5",
  "optionD": "6",
  "correctAnswer": "B",
  "explanation": "2 + 2 equals 4",
  "difficulty": "easy",
  "tags": ["arithmetic", "basic"],
  "timeLimitSeconds": 60,
  "examTypeIds": ["uuid1", "uuid2"]
}
```

**Response:** `201 Created`

### Contests

#### Get All Contests
```
GET /contests?page=1&limit=20&status=scheduled&upcoming=true
Headers: Authorization: Bearer <token>
```

**Response:** `200 OK`
```json
{
  "contests": [
    {
      "id": "uuid",
      "title": "SSC CGL Mock Test 1",
      "description": "Full length mock test",
      "startTime": "2025-10-01T10:00:00Z",
      "endTime": "2025-10-01T12:00:00Z",
      "durationMinutes": 120,
      "totalQuestions": 100,
      "participantsCount": 50,
      "status": "scheduled"
    }
  ]
}
```

#### Register for Contest
```
POST /contests/:id/register
Headers: Authorization: Bearer <token>
Role: student
```

**Response:** `200 OK`

#### Start Contest
```
POST /contests/:id/start
Headers: Authorization: Bearer <token>
Role: student
```

**Response:** `200 OK`
```json
{
  "message": "Contest started",
  "questions": [
    {
      "id": "uuid",
      "questionText": "...",
      "optionA": "...",
      "optionB": "...",
      "optionC": "...",
      "optionD": "..."
    }
  ],
  "duration": 120,
  "endTime": "2025-10-01T12:00:00Z"
}
```

#### Submit Answer
```
POST /contests/:id/questions/:questionId/submit
Headers: Authorization: Bearer <token>
Role: student
```

**Body:**
```json
{
  "answer": "B",
  "timeSpent": 45
}
```

**Response:** `200 OK`
```json
{
  "message": "Answer submitted",
  "isCorrect": true
}
```

#### Submit Contest
```
POST /contests/:id/submit
Headers: Authorization: Bearer <token>
Role: student
```

**Response:** `200 OK`
```json
{
  "message": "Contest submitted successfully",
  "results": {
    "totalScore": 85,
    "correctAnswers": 85,
    "wrongAnswers": 10,
    "unanswered": 5,
    "timeTaken": 115
  }
}
```

#### Get Leaderboard
```
GET /contests/:id/leaderboard?page=1&limit=50
Headers: Authorization: Bearer <token>
```

**Response:** `200 OK`
```json
{
  "leaderboard": [
    {
      "rank": 1,
      "username": "topstudent",
      "firstName": "John",
      "lastName": "Doe",
      "totalScore": 95,
      "correctAnswers": 95,
      "timeTaken": 110,
      "percentile": 99.5,
      "isCurrentUser": false
    }
  ]
}
```

### Practice

#### Start Practice Session
```
POST /practice/start
Headers: Authorization: Bearer <token>
Role: student
```

**Body:**
```json
{
  "subjectId": "uuid",
  "topicId": "uuid",
  "practiceMode": "topic_wise",
  "difficulty": "medium",
  "limit": 20
}
```

**Response:** `200 OK`
```json
{
  "session": {
    "id": "uuid",
    "startedAt": "2025-09-30T10:00:00Z"
  },
  "questions": [ ... ]
}
```

#### Submit Practice Answer
```
POST /practice/:sessionId/submit
Headers: Authorization: Bearer <token>
Role: student
```

**Body:**
```json
{
  "questionId": "uuid",
  "answer": "B",
  "timeSpent": 30
}
```

**Response:** `200 OK`
```json
{
  "isCorrect": true,
  "correctAnswer": "B",
  "explanation": "Detailed explanation..."
}
```

### Analytics

#### Get Dashboard
```
GET /analytics/dashboard
Headers: Authorization: Bearer <token>
Role: student
```

**Response:** `200 OK`
```json
{
  "overview": {
    "totalStudyHours": 50.5,
    "currentStreak": 7,
    "totalQuestionsAttempted": 500,
    "totalCorrectAnswers": 425,
    "overallAccuracy": 85,
    "contestsParticipated": 10,
    "badgesEarned": 5
  },
  "subjectPerformance": [ ... ],
  "recentActivity": [ ... ],
  "recentBadges": [ ... ]
}
```

### Social

#### Follow User
```
POST /social/follow/:userId
Headers: Authorization: Bearer <token>
```

#### Create Study Group
```
POST /groups
Headers: Authorization: Bearer <token>
```

**Body:**
```json
{
  "name": "SSC CGL Aspirants 2025",
  "description": "Group for SSC CGL preparation",
  "examTypeId": "uuid",
  "visibility": "public",
  "maxMembers": 100
}
```

### Leaderboards

#### Get Overall Leaderboard
```
GET /leaderboards/overall?page=1&limit=50
Headers: Authorization: Bearer <token>
```

**Response:** `200 OK`
```json
{
  "leaderboard": [
    {
      "rank": 1,
      "username": "topuser",
      "totalPoints": 5000,
      "practiceStreak": 30,
      "badgesCount": 20,
      "isCurrentUser": false
    }
  ]
}
```

## Rate Limiting

- 100 requests per 15 minutes per IP
- Authentication endpoints: 5 requests per 15 minutes

## Error Codes

- `400` - Bad Request
- `401` - Unauthorized
- `403` - Forbidden
- `404` - Not Found
- `409` - Conflict
- `422` - Validation Error
- `429` - Too Many Requests
- `500` - Internal Server Error