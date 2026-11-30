// private bookmark CRUD
import { Router } from "express";
import Bookmark from "../models/Bookmark.js";
import { authMiddleware } from "../utils/auth.js";
import { isValidObjectId } from "mongoose";

const router = Router();

// lock every bookmark route behind a valid JWT
router.use(authMiddleware);

// finds a bookmark by id and makes sure it belongs to the logged-in user
async function findOwnedBookmark(req, res) {
    if (!isValidObjectId(req.params.id)) {
        res.status(404).json({ message: 'No bookmark found with this id.' });
        return null;
    }
    const bookmark = await Bookmark.findById(req.params.id);
    if (!bookmark) {
        res.status(404).json({ message: 'No bookmark found with this id.' });
        return null;
    }
    if (bookmark.user.toString() !== req.user._id) {
        res.status(403).json({ message: 'You are not allowed to access this bookmark.' });
        return null;
    }
    return bookmark;
}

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
        const bookmarks = await Bookmark.find({ user: req.user._id }).sort({ createdAt: -1 });
        res.json(bookmarks);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// GET /api/bookmarks/:id: get one bookmark, only if I own it
router.get('/:id', async (req, res) => {
    try {
        const bookmark = await findOwnedBookmark(req, res);
        if (!bookmark) return;
        res.json(bookmark);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// PUT /api/bookmarks/:id: update my bookmark
router.put('/:id', async (req, res) => {
    try {
        const bookmark = await findOwnedBookmark(req, res);
        if (!bookmark) return;
        for (const field of ['title', 'url', 'description']) {
            if (req.body[field] !== undefined) bookmark[field] = req.body[field];
        }
        const updated = await bookmark.save();
        res.json(updated);
    } catch (err) {
        res.status(400).json({ message: err.message });
    }
});

// DELETE /api/bookmarks/:id: delete my bookmark
router.delete('/:id', async (req, res) => {
    try {
        const bookmark = await findOwnedBookmark(req, res);
        if (!bookmark) return;
        await bookmark.deleteOne();
        res.json({ message: 'Bookmark deleted.', id: bookmark._id });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

export default router;