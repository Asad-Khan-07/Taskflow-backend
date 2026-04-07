const express = require('express');
const Card = require('../models/Card');
const List = require('../models/List');
const { protect } = require('../middleware/auth');

const router = express.Router();

// Create card
router.post('/', protect, async (req, res) => {
  try {
    const { title, listId, boardId } = req.body;
    const list = await List.findById(listId);
    if (!list) return res.status(404).json({ message: 'List not found' });

    const cardsCount = await Card.countDocuments({ list: listId });
    const card = await Card.create({ title, list: listId, board: boardId, position: cardsCount });
    res.status(201).json(card);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Get card by id
router.get('/:id', protect, async (req, res) => {
  try {
    const card = await Card.findById(req.params.id).populate('assignees', 'name email');
    if (!card) return res.status(404).json({ message: 'Card not found' });
    res.json(card);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Update card
router.put('/:id', protect, async (req, res) => {
  try {
    const card = await Card.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!card) return res.status(404).json({ message: 'Card not found' });
    res.json(card);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Delete card
router.delete('/:id', protect, async (req, res) => {
  try {
    await Card.findByIdAndDelete(req.params.id);
    res.json({ message: 'Card deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Move card (change list)
router.put('/:id/move', protect, async (req, res) => {
  try {
    const { listId, position } = req.body;
    const card = await Card.findByIdAndUpdate(
      req.params.id,
      { list: listId, position },
      { new: true }
    );
    res.json(card);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Reorder cards in batch
router.put('/reorder/batch', protect, async (req, res) => {
  try {
    const { cards } = req.body;
    await Promise.all(cards.map(({ _id, position, list }) =>
      Card.findByIdAndUpdate(_id, { position, list })
    ));
    res.json({ message: 'Cards reordered' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
