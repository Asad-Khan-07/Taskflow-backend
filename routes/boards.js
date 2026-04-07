const express = require('express');
const Board = require('../models/Board');
const List = require('../models/List');
const Card = require('../models/Card');
const { protect } = require('../middleware/auth');

const router = express.Router();

// Get all boards for user
router.get('/', protect, async (req, res) => {
  try {
    const boards = await Board.find({
      $or: [{ owner: req.user._id }, { members: req.user._id }]
    }).sort('-createdAt');
    res.json(boards);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Create board
router.post('/', protect, async (req, res) => {
  try {
    const { title, description, background } = req.body;
    const board = await Board.create({ title, description, background, owner: req.user._id });
    res.status(201).json(board);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Get single board with lists and cards
router.get('/:id', protect, async (req, res) => {
  try {
    const board = await Board.findById(req.params.id);
    if (!board) return res.status(404).json({ message: 'Board not found' });

    const isOwner = board.owner.toString() === req.user._id.toString();
    const isMember = board.members.some(m => m.toString() === req.user._id.toString());
    if (!isOwner && !isMember) return res.status(403).json({ message: 'Access denied' });

    const lists = await List.find({ board: board._id }).sort('position');
    const cards = await Card.find({ board: board._id }).sort('position');

    res.json({ board, lists, cards });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Update board
router.put('/:id', protect, async (req, res) => {
  try {
    const board = await Board.findById(req.params.id);
    if (!board) return res.status(404).json({ message: 'Board not found' });
    if (board.owner.toString() !== req.user._id.toString()) return res.status(403).json({ message: 'Not authorized' });

    const updated = await Board.findByIdAndUpdate(req.params.id, req.body, { new: true });
    res.json(updated);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Delete board
router.delete('/:id', protect, async (req, res) => {
  try {
    const board = await Board.findById(req.params.id);
    if (!board) return res.status(404).json({ message: 'Board not found' });
    if (board.owner.toString() !== req.user._id.toString()) return res.status(403).json({ message: 'Not authorized' });

    await List.deleteMany({ board: req.params.id });
    await Card.deleteMany({ board: req.params.id });
    await Board.findByIdAndDelete(req.params.id);
    res.json({ message: 'Board deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
