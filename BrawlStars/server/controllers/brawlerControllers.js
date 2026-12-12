const Brawler = require('../models/Brawler');

exports.getAll = async (req, res) => {
  const { mastered, search, sort } = req.query;
  const q = {};
  if (mastered === 'true') q.mastered = true;
  if (mastered === 'false') q.mastered = false;
  if (search) q.name = { $regex: search, $options: 'i' };

  let sortBy = { order: 1 };
  if (sort === 'masteredAt') sortBy = { masteredAt: 1 };
  if (sort === 'name') sortBy = { name: 1 };
  if (sort === 'rarity') sortBy = { rarity: 1, order: 1 };

  res.json(await Brawler.find(q).sort(sortBy));
};

exports.getOne = async (req, res) => {
  const b = await Brawler.findById(req.params.id);
  if (!b) return res.status(404).json({ error: 'Not found' });
  res.json(b);
};

exports.create = async (req, res) => {
  try {
    const count = await Brawler.countDocuments();
    const data = { ...req.body, order: count };
    if (Number(data.masteryRank ?? 1) === 1 && data.mastered !== false) {
      const milestoneAt = data.mastery1At || data.masteredAt || data.unlockedAt || new Date();
      data.unlockedAt = data.unlockedAt || milestoneAt;
      data.mastery1At = data.mastery1At || data.masteredAt || milestoneAt;
      data.masteredAt = data.masteredAt || data.mastery1At;
    }
    const b = await Brawler.create(data);
    res.status(201).json(b);
  } catch (e) { res.status(400).json({ error: e.message }); }
};

exports.update = async (req, res) => {
  try {
    const updates = { ...req.body };
    const milestoneFields = ['unlockedAt', 'mastery1At', 'mastery2At', 'mastery3At'];
    const hasProgressData = ['unlocked', ...milestoneFields].some(field =>
      Object.prototype.hasOwnProperty.call(req.body, field)
    );

    if (hasProgressData) {
      const rank = Number(req.body.masteryRank) || 0;
      updates.masteryRank = rank;
      updates.unlocked = req.body.unlocked === true || rank > 0;
      updates.mastered = rank > 0;
      if (rank > 0) {
        const currentMilestone = `mastery${rank}At`;
        updates.masteredAt = Object.prototype.hasOwnProperty.call(req.body, currentMilestone)
          ? req.body[currentMilestone]
          : req.body.masteredAt || null;
      } else {
        updates.masteredAt = null;
      }

      let previousDate = null;
      for (const field of milestoneFields) {
        const value = updates[field];
        if (!value) continue;

        const date = new Date(value);
        if (Number.isNaN(date.getTime())) {
          return res.status(400).json({ error: `Invalid date for ${field}` });
        }
        if (previousDate && date < previousDate) {
          return res.status(400).json({ error: 'Milestone dates must follow the mastery order' });
        }
        previousDate = date;
      }
    } else if (req.body.mastered === true) {
      const now = new Date();
      const rank = Number(req.body.masteryRank) || 3;
      updates.masteryRank = rank;
      updates.unlocked = true;
      updates.unlockedAt = req.body.unlockedAt || now;
      updates[`mastery${rank}At`] = req.body[`mastery${rank}At`] || now;
      updates.mastered = true;
      updates.masteredAt = updates[`mastery${rank}At`];
    } else if (req.body.mastered === false) {
      updates.unlocked = true;
      updates.masteryRank = 0;
      updates.mastered = false;
      updates.masteredAt = null;
      updates.mastery1At = null;
      updates.mastery2At = null;
      updates.mastery3At = null;
    }

    const b = await Brawler.findByIdAndUpdate(req.params.id, updates, {
      new: true,
      runValidators: true,
    });
    if (!b) return res.status(404).json({ error: 'Not found' });
    res.json(b);
  } catch (e) { res.status(400).json({ error: e.message }); }
};

exports.remove = async (req, res) => {
  await Brawler.findByIdAndDelete(req.params.id);
  res.json({ ok: true });
};

exports.reorder = async (req, res) => {
  const { orderedIds } = req.body;
  await Promise.all(orderedIds.map((id, i) =>
    Brawler.findByIdAndUpdate(id, { order: i })
  ));
  res.json({ ok: true });
};