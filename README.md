# PropertyPro

A full-stack real estate marketplace and listing management application built with HTML, CSS, JavaScript, Node.js, Express, MongoDB/Mongoose, JWT and bcrypt.

## Features

- Responsive home, explore, property details, dashboard, listings, add/edit listing, favourites, enquiries, contact, authentication and admin views.
- Register/login with bcrypt password hashing and JWT authentication.
- Roles: `user`, `agent`, `admin`. Public registration safely creates only `user` accounts.
- Property CRUD, search by city/keyword, type, sale/rent and price range.
- Property image URLs (comma-separated public image URLs).
- Favourites, property enquiries and enquiry status tracking.
- Contact messages stored in MongoDB.
- Admin overview, user role/access management, listing moderation and message/enquiry visibility.
- Postman collection and environment included.

## Requirements

- Node.js 18 or newer and npm.
- MongoDB Atlas account (or local MongoDB).
- Public image URLs if you want to display property photos.

## Run locally on Windows

```powershell
npm install
Copy-Item .env.example .env
npm run dev
```

Open **http://localhost:5001**.

Edit `.env` and provide at least `MONGODB_URI` and a strong `JWT_SECRET`. The server intentionally refuses to start without a MongoDB connection string.

## Configure MongoDB Atlas

1. Create a free cluster at https://www.mongodb.com/atlas.
2. In **Database Access**, create a database user and password.
3. In **Network Access**, allow your current IP address. For temporary development only, `0.0.0.0/0` allows access from anywhere; restrict this in production.
4. Choose **Connect → Drivers**, copy the Node.js connection string and replace the username, password and database name.
5. Put it in `.env` as `MONGODB_URI=...`. URL-encode special characters in the database password.
6. Start the app. Mongoose connects before Express begins listening.

## Property images

Property photos are supplied as publicly accessible image URLs. Enter one or more URLs separated by commas in the property form. No image hosting account or upload service is required.

## Environment variables

| Variable | Required | Purpose |
|---|---|---|
| `PORT` | No | Local server port; defaults to 5001. Render supplies its own `PORT`. |
| `NODE_ENV` | No | Set `production` on Render. |
| `MONGODB_URI` | Yes | MongoDB connection string. |
| `JWT_SECRET` | Yes | Long random secret used to sign access tokens. |
| `JWT_EXPIRES_IN` | No | Token expiry, defaults to `7d`. |
| `CLIENT_URL` | No | Allowed CORS origin; defaults to permissive development behavior. |

## First admin account

For safety, public registration cannot assign the `admin` role. Register normally, then promote that account directly in MongoDB Atlas **Browse Collections**:

```javascript
db.users.updateOne(
  { email: "your-admin-email@example.com" },
  { $set: { role: "admin" } }
)
```

Log out and log in again so the JWT and browser user state reflect the updated role. Do not expose database credentials or grant admin access to untrusted accounts.

## Postman

1. Import `postman/PropertyPro.postman_collection.json`.
2. Import `postman/PropertyPro.postman_environment.json`.
3. Select the **PropertyPro Local** environment.
4. Run Register or Login first. The test script saves `token` and `userId` automatically.
5. Create a property to save `propertyId`; use that ID in favourites and enquiry requests.
6. Admin requests require a token belonging to a user whose database role is `admin`.

## API overview

All routes are prefixed with `/api`.

| Method | Endpoint | Access | Purpose |
|---|---|---|---|
| POST | `/auth/register` | Public | Register |
| POST | `/auth/login` | Public | Login |
| GET | `/auth/me` | Signed in | Current user |
| GET | `/properties` | Public | Search/list active properties |
| GET | `/properties/:id` | Public / owner | Property details |
| GET | `/properties/mine` | Signed in | Current user's listings |
| POST | `/properties` | Signed in | Create listing |
| PUT | `/properties/:id` | Owner/admin | Update listing |
| DELETE | `/properties/:id` | Owner/admin | Delete listing |
| GET | `/favorites` | Signed in | List favourites |
| POST/DELETE | `/favorites/:propertyId` | Signed in | Add/remove favourite |
| GET/POST | `/inquiries` | Signed in | List/create enquiries |
| PATCH | `/inquiries/:id/status` | Recipient/admin | Update enquiry status |
| POST | `/contact` | Public | Save contact message |
| GET | `/admin/dashboard` | Admin | Platform stats |
| GET/PATCH | `/admin/users...` | Admin | Manage accounts |
| GET/PATCH | `/admin/properties...` | Admin | Moderate listings |
| GET | `/admin/inquiries` | Admin | View enquiries |
| GET | `/admin/messages` | Admin | View contact messages |

Property `images` can be sent as an array of publicly accessible image URLs. `amenities` can be sent as an array or comma-separated string.

## Deploy to Render

1. Push this project to a Git repository.
2. In Render, create **New → Web Service** and connect the repository.
3. Runtime: Node. Build command: `npm install`. Start command: `npm start`.
4. Add environment variables in Render:
   - `NODE_ENV=production`
   - `MONGODB_URI` (Atlas connection string; allow Render outbound access in Atlas network settings as appropriate)
   - `JWT_SECRET` (long unique random secret)
   - `JWT_EXPIRES_IN=7d` (optional)
   - `CLIENT_URL=https://your-service.onrender.com` (set to your deployed origin)
5. Do not set a fixed `PORT` on Render; the app listens on `process.env.PORT` and falls back to 5001 locally.
6. Deploy. Render's assigned URL serves both the frontend and `/api` endpoints.

## Security and implementation notes

- Passwords are hashed with bcrypt (12 rounds) and never returned by API responses.
- JWTs are required for private APIs; role checks are server-side.
- Registration does not accept a role field, preventing self-assigned admin accounts.
- Express Helmet, a JSON body limit, API rate limiting, Mongoose validation and file size/type limits are enabled.
- This is a starter production architecture, not a substitute for a security review. For a public launch, add email verification, password reset, audit logs, image deletion lifecycle, pagination controls in admin tables, stronger request validation, automated tests and a managed secrets process.
