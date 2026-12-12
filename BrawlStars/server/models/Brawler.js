const mongoose = require('mongoose');

const brawlerSchema = new mongoose.Schema({
  name:        { type: String, required: true, unique: true, trim: true },
  rarity:      { type: String, enum: ['Common','Rare','Super Rare','Epic','Mythic','Legendary'], default: 'Common' },
  classType:   { type: String, default: 'Damage Dealer' },
  order:       { type: Number, default: 0 },
  unlocked:    { type: Boolean, default: true },
  unlockedAt:  { type: Date, default: null },
  mastery1At:  { type: Date, default: null },
  mastery2At:  { type: Date, default: null },
  mastery3At:  { type: Date, default: null },
  mastered:    { type: Boolean, default: true },
  masteredAt:  { type: Date, default: null },
  masteryRank: { type: Number, enum: [0, 1, 2, 3], default: 1 },
  notes:       { type: String, default: '' },
}, { timestamps: true });

brawlerSchema.index({ order: 1 });

module.exports = mongoose.model('Brawler', brawlerSchema);