const mongoose = require('mongoose');

const boardSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true },
  description: { type: String, default: '' },
  background: { type: String, default: '#1e293b' },
  owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  members: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  isStarred: { type: Boolean, default: false }
}, { timestamps: true });

module.exports = mongoose.model('Board', boardSchema);
