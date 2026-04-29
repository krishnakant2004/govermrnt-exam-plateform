# Prisma + Neon PostgreSQL Setup Guide

Complete guide for setting up Prisma ORM with Neon serverless PostgreSQL database.

---

## 🚀 Quick Start

### 1. Install Prisma

```bash
npm install prisma @prisma/client
npx prisma init
```

This creates:
- `prisma/schema.prisma` - Your database schema
- `.env` - Environment variables file

---

### 2. Configure Database URL

Edit your `.env` file:

```env
DATABASE_URL="postgresql://username:password@ep-xxx.us-east-2.aws.neon.tech/neondb?sslmode=require"
```

**Get your Neon connection string:**
1. Go to [Neon Console](https://console.neon.tech)
2. Select your project
3. Copy the connection string from "Connection Details"

---

### 3. Define Your Schema

Edit `prisma/schema.prisma`:

```prisma
generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}

model User {
  id        Int      @id @default(autoincrement())
  email     String   @unique
  name      String?
  posts     Post[]
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt
}

model Post {
  id        Int      @id @default(autoincrement())
  title     String
  content   String?
  published Boolean  @default(false)
  author    User     @relation(fields: [authorId], references: [id])
  authorId  Int
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt
}
```

---

### 4. Push Schema to Database

```bash
npx prisma db push
```

This creates the tables in your Neon database.

---

### 5. Generate Prisma Client

```bash
npx prisma generate
```

This generates the type-safe Prisma Client based on your schema.

---

## 💻 Usage Examples

### Basic Setup

Create `index.js`:

```javascript
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  // Your database queries here
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
```

---

### Create Records

```javascript
// Create a single user
const newUser = await prisma.user.create({
  data: {
    email: 'alice@example.com',
    name: 'Alice',
  },
});

// Create user with related posts
const userWithPosts = await prisma.user.create({
  data: {
    email: 'bob@example.com',
    name: 'Bob',
    posts: {
      create: [
        { title: 'My first post', content: 'Hello World!' },
        { title: 'Second post', published: true },
      ],
    },
  },
});

// Create many records at once
const manyUsers = await prisma.user.createMany({
  data: [
    { email: 'user1@test.com', name: 'User 1' },
    { email: 'user2@test.com', name: 'User 2' },
    { email: 'user3@test.com', name: 'User 3' },
  ],
});
```

---

### Read Records

```javascript
// Find all users
const allUsers = await prisma.user.findMany();

// Find user by ID with related posts
const user = await prisma.user.findUnique({
  where: { id: 1 },
  include: { posts: true },
});

// Find with filters
const filteredUsers = await prisma.user.findMany({
  where: {
    email: { contains: 'example.com' },
    posts: {
      some: {
        published: true,
      },
    },
  },
  orderBy: { createdAt: 'desc' },
  take: 10,
  skip: 0,
});

// Find first matching record
const firstUser = await prisma.user.findFirst({
  where: { email: { endsWith: '@example.com' } },
});

// Count records
const userCount = await prisma.user.count({
  where: { posts: { some: { published: true } } },
});
```

---

### Update Records

```javascript
// Update a single user
const updatedUser = await prisma.user.update({
  where: { id: 1 },
  data: { name: 'Alice Updated' },
});

// Update many records
const updateMany = await prisma.post.updateMany({
  where: { published: false },
  data: { published: true },
});

// Upsert (update or create)
const upsertUser = await prisma.user.upsert({
  where: { email: 'charlie@example.com' },
  update: { name: 'Charlie Updated' },
  create: { email: 'charlie@example.com', name: 'Charlie' },
});

// Update with relations
const updateWithPosts = await prisma.user.update({
  where: { id: 1 },
  data: {
    posts: {
      create: { title: 'New post' },
      updateMany: {
        where: { published: false },
        data: { published: true },
      },
    },
  },
});
```

---

### Delete Records

```javascript
// Delete a single user
const deletedUser = await prisma.user.delete({
  where: { id: 1 },
});

// Delete many records
const deleteMany = await prisma.post.deleteMany({
  where: { published: false },
});

// Delete all records (careful!)
const deleteAll = await prisma.user.deleteMany();
```

---

### Advanced Queries

```javascript
// Transactions
const result = await prisma.$transaction([
  prisma.user.create({ data: { email: 'user@test.com', name: 'User' } }),
  prisma.post.create({ data: { title: 'Post', authorId: 1 } }),
]);

// Raw SQL queries
const users = await prisma.$queryRaw`SELECT * FROM "User" WHERE "email" LIKE ${'%@example.com'}`;

// Aggregate functions
const stats = await prisma.post.aggregate({
  _count: true,
  _avg: { authorId: true },
  where: { published: true },
});

// Group by
const groupedPosts = await prisma.post.groupBy({
  by: ['authorId'],
  _count: { id: true },
  having: { id: { _count: { gt: 2 } } },
});
```

---

## 🛠️ Advanced Features

### Database Introspection

If you have an existing Neon database:

```bash
npx prisma db pull
```

This generates your `schema.prisma` from the existing database structure.

---

### Prisma Studio (Visual Database Browser)

```bash
npx prisma studio
```

Opens a visual interface in your browser to view and edit data.

---

### Migrations

For production environments, use migrations instead of `db push`:

```bash
# Create a new migration
npx prisma migrate dev --name init

# Apply migrations in production
npx prisma migrate deploy

# Reset database (development only)
npx prisma migrate reset
```

---

### Database Seeding

Create `prisma/seed.js`:

```javascript
import { PrismaClient } from '@prisma/client';
const prisma = new PrismaClient();

async function main() {
  await prisma.user.createMany({
    data: [
      { email: 'user1@test.com', name: 'User 1' },
      { email: 'user2@test.com', name: 'User 2' },
    ],
  });
  
  console.log('Database seeded!');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
```

Add to `package.json`:

```json
{
  "prisma": {
    "seed": "node prisma/seed.js"
  }
}
```

Run seeding:

```bash
npx prisma db seed
```

---

## 🔧 Neon-Specific Configuration

### Connection Pooling

For serverless environments (Vercel, AWS Lambda), use Neon's connection pooling:

```env
# Regular connection (for migrations)
DATABASE_URL="postgresql://user:pass@ep-xxx.neon.tech/db?sslmode=require"

# Pooled connection (for app queries)
DATABASE_URL="postgresql://user:pass@ep-xxx-pooler.neon.tech/db?sslmode=require"
```

Update `schema.prisma`:

```prisma
datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
  directUrl = env("DIRECT_URL")  // For migrations
}
```

---

### Optimize for Serverless

Add to your Prisma Client initialization:

```javascript
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient({
  log: ['error', 'warn'],
  errorFormat: 'minimal',
});

// Use connection pooling
prisma.$connect();

export default prisma;
```

---

## 📚 Common Commands

| Command | Description |
|---------|-------------|
| `npx prisma init` | Initialize Prisma in project |
| `npx prisma generate` | Generate Prisma Client |
| `npx prisma db push` | Push schema to database |
| `npx prisma db pull` | Pull schema from database |
| `npx prisma migrate dev` | Create and apply migration |
| `npx prisma migrate deploy` | Apply migrations in production |
| `npx prisma studio` | Open visual database browser |
| `npx prisma db seed` | Run database seeding |
| `npx prisma format` | Format schema.prisma file |
| `npx prisma validate` | Validate schema.prisma |

---

## 💡 Best Practices

1. **Use connection pooling** for serverless deployments
2. **Close connections** properly with `prisma.$disconnect()`
3. **Use transactions** for related operations
4. **Index frequently queried fields** in your schema
5. **Use migrations** in production (not `db push`)
6. **Separate read/write connections** for high-traffic apps
7. **Enable query logging** during development
8. **Use type-safe queries** - leverage Prisma's autocomplete

---

## 🔗 Useful Links

- [Prisma Documentation](https://www.prisma.io/docs)
- [Neon Documentation](https://neon.tech/docs)
- [Prisma + Neon Guide](https://neon.tech/docs/guides/prisma)
- [Prisma Schema Reference](https://www.prisma.io/docs/reference/api-reference/prisma-schema-reference)

---

## 🆘 Common Issues

**Issue: Connection timeout**
- Use Neon's pooled connection URL
- Increase connection timeout in Prisma Client

**Issue: Migration failed**
- Use `directUrl` for migrations
- Check database permissions

**Issue: Slow queries**
- Add indexes to frequently queried fields
- Use `select` to fetch only needed fields
- Enable query optimization in Neon console

---

Happy coding with Prisma and Neon! 🚀