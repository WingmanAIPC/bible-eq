export interface Habit {
  id: string;
  label: string;
  why: string; // the verse behind it
}

export const DEFAULT_HABITS: Habit[] = [
  { id: "scripture", label: "Read Scripture", why: "Psalm 1:2-3" },
  { id: "pray", label: "Pray (even 5 minutes)", why: "Mark 1:35" },
  { id: "gratitude", label: "Name 3 things I'm thankful for", why: "1 Thessalonians 5:16-18" },
  { id: "body", label: "Move my body / get outside", why: "1 Corinthians 6:19-20" },
  { id: "people", label: "Reach out to someone", why: "Hebrews 10:24-25" },
  { id: "phone", label: "No phone the first 30 minutes", why: "Psalm 5:3" },
  { id: "sleep", label: "In bed on time", why: "Psalm 127:2" },
];

/** A 21-day path through the whole story of the Bible for a beginner. */
export const STARTER_PLAN: { ref: string; title: string; why: string }[] = [
  { ref: "Genesis 1", title: "Creation", why: "God made everything good—including you, in His image." },
  { ref: "Genesis 3", title: "The Fall", why: "Where things broke, and the first promise of a rescuer (v. 15)." },
  { ref: "Genesis 12", title: "The Promise", why: "God chooses Abraham to bless all nations through his family." },
  { ref: "Exodus 3", title: "The Burning Bush", why: "God hears His suffering people and reveals His name." },
  { ref: "Exodus 20", title: "The Ten Commandments", why: "How a rescued people are to live." },
  { ref: "1 Samuel 17", title: "David and Goliath", why: "Courage that comes from trusting God." },
  { ref: "Psalm 23", title: "The Shepherd", why: "The most loved prayer of trust ever written." },
  { ref: "Psalm 51", title: "A Broken Heart", why: "How to come back to God after failing." },
  { ref: "Proverbs 3", title: "Wisdom", why: "Trust, humility, and daily wisdom for a man's life." },
  { ref: "Isaiah 53", title: "The Suffering Servant", why: "Written ~700 years before Jesus—read it and see." },
  { ref: "Mark 1", title: "Jesus Arrives", why: "The good news begins. Fast-paced and direct." },
  { ref: "Matthew 5", title: "The Sermon on the Mount", why: "Jesus describes what His people look like." },
  { ref: "Matthew 6", title: "Prayer and Worry", why: "The Lord's Prayer, and why not to be anxious." },
  { ref: "Luke 15", title: "Lost and Found", why: "Three stories of how God pursues the lost." },
  { ref: "John 3", title: "Born Again", why: "Nicodemus, and the most famous verse in the Bible." },
  { ref: "John 11", title: "Lazarus", why: "Jesus weeps, and shows His power over death." },
  { ref: "Mark 15", title: "The Cross", why: "Jesus dies in our place." },
  { ref: "Luke 24", title: "He Is Risen", why: "The resurrection changes everything." },
  { ref: "Acts 2", title: "The Spirit and the Church", why: "God's Spirit comes and the church is born." },
  { ref: "Romans 8", title: "No Condemnation", why: "Possibly the greatest chapter on hope in the Bible." },
  { ref: "Revelation 21", title: "All Things New", why: "How the story ends: no more tears." },
];
