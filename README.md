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
- 📮 Postman collection: `https://go.postman.co/workspace/f7239608-85ee-47ca-97a7-aa08ec02c38d/collection/60095790-4a1c7167-e71f-4e27-a7aa-71a082bb6ff8`

## Endpoints
| Method | Path | Auth | What it does |
|---|---|---|---|
| POST | /api/users/register | none | Create a local account |
| POST | /api/users/login | none | Log in, returns a JWT |
| GET | /api/users/me | JWT | Shows the logged-in user |
| GET | /api/users/auth/github | none | Starts GitHub login |
| GET | /api/users/auth/github/callback | GitHub | Returns a JWT after GitHub login |
| POST | /api/bookmarks | JWT | Create a bookmark |
| GET | /api/bookmarks | JWT | List my bookmarks |
| GET | /api/bookmarks/:id | JWT + owner | Get one of my bookmarks |
| PUT | /api/bookmarks/:id | JWT + owner | Update one of my bookmarks |
| DELETE | /api/bookmarks/:id | JWT + owner | Delete one of my bookmarks |

## Project Structure
- `config/connection.js`: connects to MongoDB Atlas
- `config/passport.js`: GitHub strategy (finds, links by email, or creates users)
- `models/User.js`: user with hashed password and/or githubId
- `models/Bookmark.js`: bookmark with an owner (user) reference
- `routes/userRoutes.js`: register, login, me, GitHub routes
- `routes/bookmarkRoutes.js`: protected CRUD with an ownership check helper
- `utils/auth.js`: signToken + authMiddleware

## What Tripped Me Up
- Forgot the `username` field in the User schema, so Mongoose dropped it
- `validateSync()` is deprecated in Mongoose 9, so use `validate()`
- Imported `../models/user.js` instead of `User.js`, which works on Windows but breaks elsewhere
- Typed `user.findOne` (a variable) instead of `User.findOne` (the model)
- Parentheses around `await` made `.sort()` run on an array instead of the database query
- JWTs expire after 2 hours, so I had to log in again to get a fresh one

## Reflection
**What was the hardest part?**
👉 The hardest part for me were the small bugs that didn't show as bugs. Typing `user.js` instead of `User.js` worked in the code but crashed the server. Putting parentheses around `await` made `sort()` run on a plain array instead of a database. This made me slow down and really read the error messages and check the spelling of all files.

**How does the app keep one user out of another user's bookmarks?**
👉 I used `authMiddleware` so that every bookmark route runs it first, needing a valid JWT (otherwise you get a 401). To make sure the owner is valid when a bookmark is created it comes from the token and not the request body. For the GET one, PUT and DELETE, a helper function compares the id's and if they don't match a 403 is returned.

**What would I add next?**
👉 I would add a React Frontend with "Log in with GitHub" and a bookmarks page so it gets saved automatically. I would also add search and tags for bookmarks.