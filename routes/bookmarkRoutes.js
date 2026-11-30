// private bookmark CRUD
import { Router } from "express";
import Bookmark from "../models/Bookmark.js";
import { authMiddleware } from "../utils/auth.js";

const router = Router();

// lock every bookmark route behind a valid JWT
router.use(authMiddleware);

// POST /api/bookmarks: create a new bookmark
router.post("/", async (req, res) => {
    try {
        const { title, url, description } = req.body;
        const bookmark = await Bookmark.create({ title, url, description, user: req.user._id });
        res.status(201).json(bookmark);
    } catch (err) {
        res.status(400).json({ message: err.message });
    }
});

// GET /api/bookmarks: get all bookmarks for the logged-in user
router.get('/', async (req, res) => {
    try {
        const bookmarks = (await Bookmark.find({ user: req.user._id })).toSorted({ createdAt: -1 });
        res.json(bookmarks);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

export default router;