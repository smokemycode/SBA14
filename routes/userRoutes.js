// routes for signing up, logging in, and GitHub login
import { Router } from "express";
import User from "../models/User.js";
import { signToken, authMiddleware } from "../utils/auth.js";
import passport from "../config/passport.js";

const router = Router();

// POST /api/users/register: create a local (email + password) account
router.post("/register", async (req, res) => {
	try {
        // get the username, email, and password from the request body
		const { username, email, password } = req.body;
		const existingUser = await User.findOne({ email: email?.toLowerCase() });
		if (existingUser) {
			return res
				.status(400)
				.json({ message: "A user with that email already exists." });
		}
        // create the user in the database
		const user = await User.create({ username, email, password });
		const token = signToken(user);
		res.status(201).json({ token, user });
	} catch (err) {
		res.status(400).json({ message: err.message });
	}
});

// POST /api/users/login: check email and password and send back a JWT
router.post('/login', async (req, res) => {
    try {
        const { email, password } = req.body;
        const user = await User.findOne({ email: email?.toLowerCase() });
        const correctPW = user && await user.isCorrectPassword(password);
        if (!correctPW) {
            return res.status(400).json({ message: 'Incorrect email or password.' });
        }
        // create a signed token and send it back to the client
        const token = signToken(user);
        res.json({ token, user });
    } catch (err) {
        res.status(400).json({ message: err.message });
    }
});

// GET /api/users/me: shows who the logged-in user is; protected route
router.get('/me', authMiddleware, async (req, res) => {
    const user = await User.findById(req.user._id);
    res.json(user);
});

// GET /api/users/auth/github: starts the GitHub login process
router.get('/auth/github', passport.authenticate('github', { session: false}))

// GET /api/users/auth/github/callback: GitHub redirects here after login
router.get('/auth/github/callback', 
    passport.authenticate('github', { session: false, failureRedirect: '/api/users/auth/github/failure'}),
    (req, res) => {
        const token = signToken(req.user);
        res.redirect(`/api/users/auth/github/success?token=${token}`);
    }
);

// shows the token after a successful GitHub login
router.get('/auth/github/success', (req, res) => {
    res.json({ message: 'GitHub login worked 🎉', token: req.query.token });
});

// shows the failure message after a failed GitHub login
router.get('/auth/github/failure', (req, res) => {
    res.status(401).json({ message: 'GitHub login failed 😢' });
});

export default router;
