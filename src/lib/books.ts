export type Section =
  | "Law"
  | "History"
  | "Wisdom & Poetry"
  | "Major Prophets"
  | "Minor Prophets"
  | "Gospels"
  | "Acts"
  | "Paul's Letters"
  | "General Letters"
  | "Prophecy";

export interface Book {
  id: string; // USFM code used by the text API
  name: string;
  slug: string;
  chapters: number;
  testament: "OT" | "NT";
  section: Section;
  theme: string;
}

const b = (
  id: string,
  name: string,
  chapters: number,
  testament: "OT" | "NT",
  section: Section,
  theme: string,
): Book => ({
  id,
  name,
  slug: name.toLowerCase().replace(/\s+/g, "-"),
  chapters,
  testament,
  section,
  theme,
});

export const BOOKS: Book[] = [
  b("GEN", "Genesis", 50, "OT", "Law", "Beginnings: creation, the fall, and God's promise to Abraham's family."),
  b("EXO", "Exodus", 40, "OT", "Law", "God rescues Israel from slavery and lives among His people."),
  b("LEV", "Leviticus", 27, "OT", "Law", "How a holy God and sinful people can dwell together."),
  b("NUM", "Numbers", 36, "OT", "Law", "Wilderness wandering: God's faithfulness despite grumbling and unbelief."),
  b("DEU", "Deuteronomy", 34, "OT", "Law", "Moses' farewell: remember, love, and obey the Lord."),
  b("JOS", "Joshua", 24, "OT", "History", "God keeps His promise and gives Israel the land."),
  b("JDG", "Judges", 21, "OT", "History", "A cycle of sin, suffering, crying out, and rescue."),
  b("RUT", "Ruth", 4, "OT", "History", "Loyal love and a kinsman-redeemer in dark days."),
  b("1SA", "1 Samuel", 31, "OT", "History", "From judges to kings: Samuel, Saul, and young David."),
  b("2SA", "2 Samuel", 24, "OT", "History", "David's reign—his triumphs, his sin, and God's covenant."),
  b("1KI", "1 Kings", 22, "OT", "History", "Solomon's wisdom, a divided kingdom, and Elijah's ministry."),
  b("2KI", "2 Kings", 25, "OT", "History", "Kings rise and fall until both kingdoms go into exile."),
  b("1CH", "1 Chronicles", 29, "OT", "History", "Israel's story retold, centered on David and worship."),
  b("2CH", "2 Chronicles", 36, "OT", "History", "The temple, the kings of Judah, and the call to return."),
  b("EZR", "Ezra", 10, "OT", "History", "Exiles return to rebuild the temple and recommit to God's Word."),
  b("NEH", "Nehemiah", 13, "OT", "History", "Prayerful leadership rebuilds Jerusalem's walls."),
  b("EST", "Esther", 10, "OT", "History", "God's hidden hand preserves His people—'for such a time as this.'"),
  b("JOB", "Job", 42, "OT", "Wisdom & Poetry", "Suffering, honest questions, and meeting God in the whirlwind."),
  b("PSA", "Psalms", 150, "OT", "Wisdom & Poetry", "Israel's prayer book—every human emotion brought to God."),
  b("PRO", "Proverbs", 31, "OT", "Wisdom & Poetry", "Practical wisdom for everyday life, rooted in the fear of the Lord."),
  b("ECC", "Ecclesiastes", 12, "OT", "Wisdom & Poetry", "Life 'under the sun' is vapor without God."),
  b("SNG", "Song of Solomon", 8, "OT", "Wisdom & Poetry", "A celebration of faithful, married love."),
  b("ISA", "Isaiah", 66, "OT", "Major Prophets", "Judgment and comfort; the coming Servant who saves."),
  b("JER", "Jeremiah", 52, "OT", "Major Prophets", "A weeping prophet warns of exile and promises a new covenant."),
  b("LAM", "Lamentations", 5, "OT", "Major Prophets", "Grief over Jerusalem—and mercies new every morning."),
  b("EZK", "Ezekiel", 48, "OT", "Major Prophets", "God's glory departs and returns; dry bones live again."),
  b("DAN", "Daniel", 12, "OT", "Major Prophets", "Faithfulness in exile; God rules over the kingdoms of men."),
  b("HOS", "Hosea", 14, "OT", "Minor Prophets", "God's relentless love for an unfaithful people."),
  b("JOL", "Joel", 3, "OT", "Minor Prophets", "The Day of the Lord and the outpouring of the Spirit."),
  b("AMO", "Amos", 9, "OT", "Minor Prophets", "Let justice roll down—religion without righteousness is empty."),
  b("OBA", "Obadiah", 1, "OT", "Minor Prophets", "Pride brings a fall; God defends His people."),
  b("JON", "Jonah", 4, "OT", "Minor Prophets", "A runaway prophet and a God who shows mercy to enemies."),
  b("MIC", "Micah", 7, "OT", "Minor Prophets", "Do justice, love mercy, walk humbly with your God."),
  b("NAM", "Nahum", 3, "OT", "Minor Prophets", "God's justice against cruel Nineveh."),
  b("HAB", "Habakkuk", 3, "OT", "Minor Prophets", "Wrestling with God's ways—and choosing to trust Him."),
  b("ZEP", "Zephaniah", 3, "OT", "Minor Prophets", "Judgment is coming, yet God rejoices over His people with singing."),
  b("HAG", "Haggai", 2, "OT", "Minor Prophets", "Put first things first: rebuild God's house."),
  b("ZEC", "Zechariah", 14, "OT", "Minor Prophets", "Visions of hope and the coming humble King."),
  b("MAL", "Malachi", 4, "OT", "Minor Prophets", "A call back to wholehearted worship before the silence."),
  b("MAT", "Matthew", 28, "NT", "Gospels", "Jesus the promised King and His kingdom."),
  b("MRK", "Mark", 16, "NT", "Gospels", "Jesus the servant—action-packed and urgent."),
  b("LUK", "Luke", 24, "NT", "Gospels", "Jesus the Savior who seeks the lost and outcast."),
  b("JHN", "John", 21, "NT", "Gospels", "Jesus is God in the flesh—believe and have life."),
  b("ACT", "Acts", 28, "NT", "Acts", "The Spirit-empowered church spreads the gospel."),
  b("ROM", "Romans", 16, "NT", "Paul's Letters", "The gospel explained: righteousness by faith in Christ."),
  b("1CO", "1 Corinthians", 16, "NT", "Paul's Letters", "Correcting a messy church—love is the more excellent way."),
  b("2CO", "2 Corinthians", 13, "NT", "Paul's Letters", "God's power made perfect in weakness."),
  b("GAL", "Galatians", 6, "NT", "Paul's Letters", "Freedom in Christ, not in rule-keeping."),
  b("EPH", "Ephesians", 6, "NT", "Paul's Letters", "Who you are in Christ, and how to walk in it."),
  b("PHP", "Philippians", 4, "NT", "Paul's Letters", "Joy and contentment in every circumstance."),
  b("COL", "Colossians", 4, "NT", "Paul's Letters", "Christ is supreme and sufficient."),
  b("1TH", "1 Thessalonians", 5, "NT", "Paul's Letters", "Encouragement to live faithfully until Jesus returns."),
  b("2TH", "2 Thessalonians", 3, "NT", "Paul's Letters", "Stand firm and keep working while you wait."),
  b("1TI", "1 Timothy", 6, "NT", "Paul's Letters", "Guidance for church life and godly leadership."),
  b("2TI", "2 Timothy", 4, "NT", "Paul's Letters", "Paul's last words: guard the gospel, endure hardship."),
  b("TIT", "Titus", 3, "NT", "Paul's Letters", "Sound teaching produces good works."),
  b("PHM", "Philemon", 1, "NT", "Paul's Letters", "The gospel reconciles a slave and his master."),
  b("HEB", "Hebrews", 13, "NT", "General Letters", "Jesus is better—so hold fast and don't drift."),
  b("JAS", "James", 5, "NT", "General Letters", "Real faith works: trials, the tongue, and humility."),
  b("1PE", "1 Peter", 5, "NT", "General Letters", "Hope and holiness while suffering."),
  b("2PE", "2 Peter", 3, "NT", "General Letters", "Grow in grace; beware false teachers."),
  b("1JN", "1 John", 5, "NT", "General Letters", "Assurance: God is light, God is love."),
  b("2JN", "2 John", 1, "NT", "General Letters", "Walk in truth and love."),
  b("3JN", "3 John", 1, "NT", "General Letters", "Support faithful workers; imitate what is good."),
  b("JUD", "Jude", 1, "NT", "General Letters", "Contend for the faith; God is able to keep you."),
  b("REV", "Revelation", 22, "NT", "Prophecy", "Jesus wins: the Lamb reigns and makes all things new."),
];

export const SECTIONS: Section[] = [
  "Law",
  "History",
  "Wisdom & Poetry",
  "Major Prophets",
  "Minor Prophets",
  "Gospels",
  "Acts",
  "Paul's Letters",
  "General Letters",
  "Prophecy",
];

const bySlug = new Map(BOOKS.map((bk) => [bk.slug, bk]));

export function getBook(slug: string): Book | undefined {
  return bySlug.get(slug.toLowerCase());
}

/** Resolve names people actually type ("Psalm", "Song of Songs", "1 Jn"). */
const ALIASES: Record<string, string> = {
  psalm: "psalms",
  "song-of-songs": "song-of-solomon",
  songs: "song-of-solomon",
  canticles: "song-of-solomon",
  revelations: "revelation",
};

export function findBook(name: string): Book | undefined {
  const s = name.trim().toLowerCase().replace(/\./g, "").replace(/\s+/g, "-");
  return bySlug.get(ALIASES[s] ?? s);
}

/** Next / previous chapter across book boundaries. */
export function neighbor(book: Book, chapter: number, dir: 1 | -1) {
  if (dir === 1 && chapter < book.chapters) return { book, chapter: chapter + 1 };
  if (dir === -1 && chapter > 1) return { book, chapter: chapter - 1 };
  const i = BOOKS.indexOf(book) + dir;
  if (i < 0 || i >= BOOKS.length) return null;
  const nb = BOOKS[i];
  return { book: nb, chapter: dir === 1 ? 1 : nb.chapters };
}

/**
 * Like flipping a physical Bible open: every chapter is equally likely,
 * so long books (Psalms, Isaiah) come up more often than short ones.
 */
export function randomChapter(testament?: "OT" | "NT") {
  const pool = testament ? BOOKS.filter((bk) => bk.testament === testament) : BOOKS;
  const total = pool.reduce((n, bk) => n + bk.chapters, 0);
  let r = Math.floor(Math.random() * total);
  for (const bk of pool) {
    if (r < bk.chapters) return { book: bk, chapter: r + 1 };
    r -= bk.chapters;
  }
  return { book: pool[0], chapter: 1 };
}

export function chapterHref(book: Book, chapter: number, verse?: number) {
  return `/read/${book.slug}/${chapter}${verse ? `#v${verse}` : ""}`;
}
