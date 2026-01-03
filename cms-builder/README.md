# CMS Builder (Offline-first, Deploy-ready)

A Next.js (App Router) CMS with:
- Super Admin user management
- Block-based page builder (Option A)
- Global theme settings
- JPG/PNG uploads
- JSON file persistence (offline-first), easy to migrate to a database later

## Default Super Admin (seeded automatically)
- username: `superadmin123`
- password: `isaiah53`

## Quick start
1. Install dependencies:
```bash
npm install
```

2. Run locally (offline):
```bash
npm run dev
```

3. Open:
- Public home: http://localhost:3000
- Admin login: http://localhost:3000/login

## Deploy
Build + start:
```bash
npm run build
npm start
```

### Data storage
- JSON files are stored in `/data`
- Uploads are stored in `/public/uploads`

> NOTE: If you deploy to serverless platforms, local filesystem persistence may be ephemeral.
> For always-on persistence, deploy to a VPS/Docker/VM or swap the storage layer to a database.
