# GitHub Repository Setup Guide

Complete guide to push FarmLokal assignment to GitHub.

## 📋 Repository Structure

Your repository will look like this:

```
farmlokal-assignment/                    # Root repository
│
├── README.md                            # Main project overview
├── SETUP.md                             # Quick setup instructions
├── .gitignore                           # Git ignore rules
├── docker-compose.yml                   # Multi-container setup
│
├── backend/                             # Backend API folder
│   ├── src/                             # Source code
│   ├── scripts/                         # Seeding & testing scripts
│   ├── Dockerfile                       # Backend Docker config
│   ├── package.json                     # Dependencies
│   ├── tsconfig.json                    # TypeScript config
│   ├── .env.example                     # Environment template
│   ├── README.md                        # Backend documentation
│   ├── DEPLOYMENT.md                    # Deployment guide
│   ├── API-EXAMPLES.md                  # API usage examples
│   └── FarmLokal-API.postman_collection.json
│
└── frontend/                            # Frontend app folder
    ├── app/                             # Next.js pages
    ├── components/                      # React components
    ├── lib/                             # Utilities
    ├── public/                          # Static files
    ├── Dockerfile                       # Frontend Docker config
    ├── package.json                     # Dependencies
    ├── next.config.ts                   # Next.js config
    ├── tsconfig.json                    # TypeScript config
    ├── .env.local.example               # Environment template
    └── README.md                        # Frontend documentation
```

---

## 🚀 Step-by-Step GitHub Setup

### Step 1: Initialize Git Repository

```bash
# Navigate to project root
cd "c:\Users\Shubham Gupta\Desktop\farmlokal-assignment"

# Initialize git (if not already done)
git init

# Check git status
git status
```

### Step 2: Create .gitignore (Already Created)

The `.gitignore` file is already created in the root. It excludes:
- `node_modules/`
- `.env` and `.env.local` files
- Build outputs (`dist/`, `.next/`)
- Logs and temporary files
- IDE configurations

### Step 3: Add Files to Git

```bash
# Add all files
git add .

# Check what will be committed
git status

# You should see files like:
# - README.md (root)
# - SETUP.md
# - docker-compose.yml
# - backend/src/*
# - frontend/app/*
# etc.

# Make sure .env files are NOT listed (should be ignored)
```

### Step 4: Make Initial Commit

```bash
# Commit all files
git commit -m "Initial commit: FarmLokal full-stack assignment

- Backend API with OAuth2, external API integration, webhooks
- Frontend Next.js dashboard with product listing
- Docker setup with MySQL and Redis
- Load testing and Postman collection
- Comprehensive documentation"
```

### Step 5: Create GitHub Repository

**Option A: Using GitHub Web Interface**

1. Go to https://github.com/
2. Click **"+"** → **"New repository"**
3. Fill in details:
   - **Repository name**: `farmlokal-assignment`
   - **Description**: `Full-stack FarmLokal marketplace assignment with Node.js backend and Next.js frontend`
   - **Visibility**: 
     - Choose **Public** if you want to showcase it
     - Choose **Private** if required by assignment instructions
   - **Do NOT initialize** with README (we already have one)
4. Click **"Create repository"**

**Option B: Using GitHub CLI (if installed)**

```bash
# Install GitHub CLI: https://cli.github.com/
# Then run:
gh repo create farmlokal-assignment --public --source=. --remote=origin --push
```

### Step 6: Connect Local Repository to GitHub

```bash
# Replace YOUR_USERNAME with your GitHub username
git remote add origin https://github.com/YOUR_USERNAME/farmlokal-assignment.git

# Verify remote
git remote -v

# Should show:
# origin  https://github.com/YOUR_USERNAME/farmlokal-assignment.git (fetch)
# origin  https://github.com/YOUR_USERNAME/farmlokal-assignment.git (push)
```

### Step 7: Push to GitHub

```bash
# Push to main branch
git branch -M main
git push -u origin main

# Enter your GitHub credentials when prompted
# (Use Personal Access Token if 2FA is enabled)
```

### Step 8: Verify Upload

1. Go to `https://github.com/YOUR_USERNAME/farmlokal-assignment`
2. You should see:
   - ✅ README.md displayed on homepage
   - ✅ `backend/` folder
   - ✅ `frontend/` folder
   - ✅ `docker-compose.yml`
   - ✅ All documentation files

---

## 🔐 GitHub Personal Access Token (if needed)

If GitHub requires a Personal Access Token instead of password:

1. Go to https://github.com/settings/tokens
2. Click **"Generate new token"** → **"Generate new token (classic)"**
3. Give it a name: `FarmLokal Assignment`
4. Select scopes: `repo` (full control of private repositories)
5. Click **"Generate token"**
6. **Copy the token** (you won't see it again!)
7. Use this token as password when pushing to GitHub

---

## 📝 Update Repository Description

After pushing, enhance your GitHub repository:

### 1. Add Description

On GitHub repository page:
- Click **"About"** ⚙️ (right side)
- Add description: `Production-ready backend API with OAuth2, webhooks, and 1M+ product handling. Built with Node.js, TypeScript, Express, MySQL, Redis, and Next.js`
- Add topics: `nodejs`, `typescript`, `express`, `mysql`, `redis`, `nextjs`, `docker`, `assignment`
- Update website: Leave blank or add deployed URL
- Click **"Save changes"**

### 2. Enable Issues (Optional)

- Go to **Settings** → **General**
- Under **Features**, check **"Issues"**
- This allows reviewers to ask questions

### 3. Add Repository Badges (Optional)

Edit root `README.md` to add more badges:

```markdown
![License](https://img.shields.io/badge/license-MIT-blue)
![GitHub last commit](https://img.shields.io/github/last-commit/YOUR_USERNAME/farmlokal-assignment)
![GitHub repo size](https://img.shields.io/github/repo-size/YOUR_USERNAME/farmlokal-assignment)
```

---

## 📦 What Gets Pushed to GitHub

### ✅ INCLUDED (in version control)

```
✅ All source code (backend/src/, frontend/app/)
✅ Configuration files (package.json, tsconfig.json)
✅ Docker files (Dockerfile, docker-compose.yml)
✅ Documentation (README.md, DEPLOYMENT.md, etc.)
✅ Environment examples (.env.example, .env.local.example)
✅ Postman collection (FarmLokal-API.postman_collection.json)
✅ Scripts (seed-products.ts, load-test.js)
✅ .gitignore file
```

### ❌ EXCLUDED (by .gitignore)

```
❌ node_modules/ (dependencies - reinstall with npm install)
❌ .env and .env.local (secrets)
❌ dist/ and .next/ (build outputs)
❌ logs/ (runtime logs)
❌ Database files (.sql, .db)
❌ IDE configurations (.vscode/, .idea/)
```

---

## 🎯 For Assignment Submission

### Option 1: Public Repository

If assignment allows public repos:

1. Make repository **Public**
2. Share link: `https://github.com/YOUR_USERNAME/farmlokal-assignment`
3. Reviewers can clone and run with `docker-compose up -d`

### Option 2: Private Repository

If assignment requires private repos:

1. Keep repository **Private**
2. Add reviewers as collaborators:
   - Go to **Settings** → **Collaborators**
   - Click **"Add people"**
   - Enter reviewer's GitHub username
   - Send invitation
3. Share repository link

### Option 3: ZIP/Archive

If GitHub is not required:

```bash
# Create archive excluding node_modules and build files
git archive --format=zip --output=farmlokal-assignment.zip HEAD
```

---

## 📧 Submission Email Template

```
Subject: FarmLokal Backend Assignment Submission - [Your Name]

Dear Hiring Team,

I have completed the FarmLokal backend assignment. Please find the submission details below:

GitHub Repository: https://github.com/YOUR_USERNAME/farmlokal-assignment

Key Features Implemented:
✅ OAuth2 client credentials flow with token caching
✅ External API integration with circuit breaker and retry
✅ Webhook endpoint with idempotency
✅ High-performance product API (P95 < 200ms)
✅ Support for 1M+ products with cursor pagination
✅ Redis caching and rate limiting
✅ Bonus: Full Next.js frontend dashboard

Tech Stack:
- Backend: Node.js 20, TypeScript, Express, MySQL, Redis
- Frontend: Next.js 16, React 19, Tailwind CSS
- DevOps: Docker, Docker Compose

Quick Start:
1. git clone https://github.com/YOUR_USERNAME/farmlokal-assignment
2. cd farmlokal-assignment
3. docker-compose up -d
4. docker-compose exec backend npm run seed:100k
5. Open http://localhost:3000

Documentation:
- README.md - Project overview
- backend/API-EXAMPLES.md - API usage guide
- backend/DEPLOYMENT.md - Deployment instructions
- SETUP.md - Quick setup guide

Load Testing:
- Run: docker-compose exec backend npm run load-test
- P95 latency: ~145ms (Target: < 200ms) ✅

Postman Collection:
backend/FarmLokal-API.postman_collection.json

Thank you for reviewing my submission. Please let me know if you need any clarifications.

Best regards,
[Your Name]
[Your Contact]
```

---

## 🔄 Updating Repository Later

If you make changes after initial push:

```bash
# Make your changes
# ...

# Check what changed
git status

# Add changed files
git add .

# Commit with descriptive message
git commit -m "Update: Add feature X"

# Push to GitHub
git push origin main
```

---

## 🌿 Using Branches (Optional)

For cleaner development:

```bash
# Create feature branch
git checkout -b feature/new-feature

# Make changes and commit
git add .
git commit -m "Add new feature"

# Push feature branch
git push origin feature/new-feature

# Create Pull Request on GitHub
# After review, merge to main
```

---

## ✅ Pre-Submission Checklist

Before sharing your repository:

- [ ] All code committed and pushed
- [ ] `.env` files NOT in repository (check `.gitignore`)
- [ ] README.md displays correctly on GitHub
- [ ] Repository description and topics added
- [ ] Tested `git clone` and setup from fresh directory
- [ ] Docker Compose works: `docker-compose up -d`
- [ ] Database seeding works: `npm run seed:100k`
- [ ] Load tests pass: `npm run load-test`
- [ ] Frontend and backend accessible
- [ ] Postman collection included
- [ ] Documentation complete and clear

---

## 🎉 Repository is Ready!

Your repository link will be:

```
https://github.com/YOUR_USERNAME/farmlokal-assignment
```

**What Reviewers Will See:**

1. **Homepage**: Root README.md with project overview
2. **Folders**: 
   - `backend/` with complete API implementation
   - `frontend/` with Next.js dashboard
3. **Documentation**: Multiple README files, DEPLOYMENT guide, API examples
4. **Easy Setup**: One-command Docker setup
5. **Testing Tools**: Postman collection, load testing script

**Reviewers Can:**
- Clone repository
- Run `docker-compose up -d`
- Seed database
- Test APIs with Postman
- Run load tests
- View live frontend
- Review code structure
- Read comprehensive docs

---

## 📞 Need Help?

If you encounter issues:

1. **Authentication**: Use Personal Access Token
2. **Large files**: Check `.gitignore` excludes `node_modules/`
3. **Push fails**: Pull first with `git pull origin main`
4. **Wrong files**: Use `git rm --cached <file>` to untrack

---

**Good luck with your submission! 🚀**
