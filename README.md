# SBA14 – Secure Web Portal

Express + MongoDB API with local login (bcrypt + JWT), GitHub login (Passport), and private bookmarks.

## Setup
1. Run `npm install`
2. Copy `.env.example` to `.env` and fill in real values
3. Create a GitHub OAuth App with callback URL `http://localhost:3000/api/users/auth/github/callback`
4. Run `npm run dev`

## Testing
- ✅ Local register + login return a JWT (Postman)
- ✅ GET /api/users/me blocks requests without a valid token (401)
- ✅ GitHub login creates a new user and returns a JWT
- ✅ Logging in with GitHub again returns the same user (no duplicate)
- ✅ Full bookmark CRUD works for the logged-in owner
- ✅ Two-user test: neither user can view, update, or delete the other's bookmarks (403)
- ✅ Bookmark routes reject requests with no token (401)