
const mongoose = require('mongoose');
const Brawler = require('./models/Brawler');
require('dotenv').config();

const BRAWLERS = {
  Common: [
    'Shelly',
  ],

  Rare: [
    'Colt', 'Bull', 'Brock', 'Barley',
    'Nita', 'El Primo', 'Poco', 'Rosa',
  ],

  'Super Rare': [
    'Rico', 'Jessie', 'Dynamike', 'Darryl',
    'Penny', 'Tick', 'Carl', '8-Bit',
    'Jacky', 'Gus',
  ],

  Epic: [
    'Bo', 'Piper', 'Pam', 'Frank', 'Bibi',
    'Bea', 'Emz', 'Gale', 'Nani', 'Colette',
    'Edgar', 'Stu', 'Belle', 'Grom', 'Griff',
    'Ash', 'Lola', 'Bonnie', 'Sam', 'Mandy',
    'Maisie', 'Hank', 'Pearl', 'Larry & Lawrie',
    'Angelo', 'Berry', 'Shade', 'Meeple',
    'Trunk', 'Bolt',
  ],

  Mythic: [
    'Mortis', 'Tara', 'Gene', 'Mr. P', 'Max',
    'Sprout', 'Lou', 'Byron', 'Ruffs', 'Squeak',
    'Buzz', 'Fang', 'Eve', 'Janet', 'Otis',
    'Buster', 'Gray', 'R-T', 'Willow', 'Doug',
    'Chuck', 'Charlie', 'Mico', 'Melodie', 'Lily',
    'Clancy', 'Moe', 'Juju', 'Ollie', 'Lumi',
    'Finx', 'Jae-Yong', 'Alli', 'Mina', 'Ziggy',
    'Gigi', 'Glowy', 'Najia', 'Damian', 'Starr Nova',
    'Wendy', 'Cosmo', 'Vince', 'Rey', 'Ruby',
  ],

  Legendary: [
    'Spike', 'Crow', 'Leon', 'Sandy', 'Surge',
    'Amber', 'Meg', 'Chester', 'Cordelius', 'Kit',
    'Draco', 'Kenji', 'Pierce', 'Nori', 'Thunder Frogs',
  ],

  'Ultra Legendary': [
    'Kaze', 'Sirius',
  ],
};

(async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);

    console.log('Seeding brawlers...');

    let order = 0;
    let count = 0;

    for (const [rarity, names] of Object.entries(BRAWLERS)) {
      for (const name of names) {
        const recordedAt = new Date();
        await Brawler.updateOne(
          { name },
          {
            $set: { rarity, order },
            $setOnInsert: {
              name,
              unlocked: true,
              unlockedAt: recordedAt,
              mastery1At: recordedAt,
              masteryRank: 1,
              mastered: true,
              masteredAt: recordedAt,
            },
          },
          { upsert: true }
        );

        console.log(`${++count}. ${name} - ${rarity}`);
        order++;
      }
    }

    const brawlersBelowMastery1 = await Brawler.find({
      $or: [
        { masteryRank: { $lt: 1 } },
        { masteryRank: { $exists: false } },
      ],
    });

    for (const brawler of brawlersBelowMastery1) {
      const recordedAt = brawler.mastery1At || brawler.masteredAt || brawler.unlockedAt || new Date();
      await Brawler.updateOne(
        { _id: brawler._id },
        {
          $set: {
          unlocked: true,
          unlockedAt: brawler.unlockedAt || recordedAt,
          mastery1At: brawler.mastery1At || brawler.masteredAt || recordedAt,
          masteryRank: 1,
          mastered: true,
          masteredAt: brawler.masteredAt || brawler.mastery1At || recordedAt,
          },
        }
      );
    }

    console.log(`Successfully seeded ${count} brawlers!`);

  } catch (error) {
    console.error('Seeding failed:', error);
  } finally {
    await mongoose.disconnect();
  }
})();
