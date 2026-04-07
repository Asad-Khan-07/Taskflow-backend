const express = require('express');
const List = require('../models/List');
const Card = require('../models/Card');
const Board = require('../models/Board');
const { protect } = require('../middleware/auth');

const router = express.Router();

// Create list
router.post('/', protect, async (req, res) => {
  try {
    const { title, boardId } = req.body;
    const board = await Board.findById(boardId);
    if (!board) return res.status(404).json({ message: 'Board not found' });

    const listsCount = await List.countDocuments({ board: boardId });
    const list = await List.create({ title, board: boardId, position: listsCount });
    res.status(201).json(list);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Update list
router.put('/:id', protect, async (req, res) => {
  try {
    const list = await List.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!list) return res.status(404).json({ message: 'List not found' });
    res.json(list);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Delete list
router.delete('/:id', protect, async (req, res) => {
  try {
    const list = await List.findById(req.params.id);
    if (!list) return res.status(404).json({ message: 'List not found' });
    await Card.deleteMany({ list: req.params.id });
    await List.findByIdAndDelete(req.params.id);
    res.json({ message: 'List deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Reorder lists
router.put('/reorder/batch', protect, async (req, res) => {
  try {
    const { lists } = req.body;
    await Promise.all(lists.map(({ _id, position }) =>
      List.findByIdAndUpdate(_id, { position })
    ));
    res.json({ message: 'Lists reordered' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
