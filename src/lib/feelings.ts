export interface Feeling {
  slug: string;
  label: string; // "I feel ..."
  word: string; // one-word name
  hue: string; // accent color
  truth: string; // one-sentence anchor
  verses: string[]; // references, fetched live
  story: { title: string; ref: string; summary: string };
  practice: string; // one small, concrete step for today
  prayer: string;
}

export const FEELINGS: Feeling[] = [
  {
    slug: "down",
    word: "Down",
    hue: "#5b7cfa",
    label: "down / depressed",
    truth: "God meets the worn-out and discouraged with care before He gives correction.",
    verses: ["Psalm 42:5-11", "Psalm 34:18", "Matthew 11:28-30", "Isaiah 40:28-31", "Lamentations 3:19-26"],
    story: {
      title: "Elijah under the broom tree",
      ref: "1 Kings 19:1-18",
      summary:
        "Right after a huge victory, Elijah crashes—exhausted, afraid, and asking to die. God doesn't lecture him. He lets him sleep, sends food twice, then speaks in a gentle whisper and gives him a next step and a companion. Rest, food, God's voice, purpose, and people: that's the order.",
    },
    practice:
      "Do the 'Elijah basics' today: real sleep, a real meal, a walk outside, and tell one person how you're actually doing.",
    prayer:
      "Lord, I'm tired and low. I don't have much to bring You. Meet me here like You met Elijah—give me rest, give me bread, and let me hear Your quiet voice.",
  },
  {
    slug: "anxious",
    word: "Anxious",
    hue: "#9fe3dc",
    label: "anxious / worried",
    truth: "Anxiety is an invitation to hand over what you can't carry to the One who can.",
    verses: ["Philippians 4:6-8", "1 Peter 5:6-7", "Matthew 6:25-34", "Psalm 56:3-4", "Isaiah 41:10"],
    story: {
      title: "Jesus in Gethsemane",
      ref: "Matthew 26:36-46",
      summary:
        "Jesus himself was 'sorrowful, even to death.' He didn't pretend; He brought His friends close, fell on His face, and prayed honestly—three times—until He could say 'Your will be done.' Honest prayer is not a lack of faith; it is faith.",
    },
    practice:
      "Write down every worry on paper. Next to each one write 'mine' (something you can act on today) or 'His' (out of your hands). Do one 'mine,' pray over every 'His.'",
    prayer:
      "Father, my mind won't stop racing. I'm handing You these worries one by one. Guard my heart and mind with the peace that doesn't make sense.",
  },
  {
    slug: "lonely",
    word: "Lonely",
    hue: "#a78bfa",
    label: "lonely",
    truth: "You are never unseen—God sees you, and He designed you for people too.",
    verses: ["Psalm 139:1-12", "Deuteronomy 31:8", "Psalm 68:5-6", "Hebrews 13:5-6", "Ecclesiastes 4:9-12"],
    story: {
      title: "Hagar and 'the God who sees'",
      ref: "Genesis 16:6-13",
      summary:
        "Hagar, mistreated and alone, runs into the desert. The angel of the Lord finds her by a spring, calls her by name, and asks where she's going. She gives God a name no one else in Scripture does: 'You are a God who sees.'",
    },
    practice: "Text or call one person today—not to vent, just to connect. Look into a local church small group or men's group this week.",
    prayer: "God who sees, I feel invisible. Remind me You know my name, and lead me to the people You want in my life.",
  },
  {
    slug: "angry",
    word: "Angry",
    hue: "#ff4d2e",
    label: "angry",
    truth: "Anger isn't always sin, but it is always a signal—and it must not be given the wheel.",
    verses: ["Ephesians 4:26-32", "James 1:19-20", "Proverbs 15:1", "Proverbs 29:11", "Psalm 4:4"],
    story: {
      title: "God warns Cain",
      ref: "Genesis 4:3-8",
      summary:
        "Before Cain ever acts, God comes to him: 'Why are you angry? Sin is crouching at the door; its desire is for you, but you must rule over it.' God gives Cain a chance to master it. Cain doesn't take it. The warning is for us too.",
    },
    practice: "Before you respond to anyone today: pause, breathe, ask 'what am I actually afraid of or hurt by?' Write that answer down.",
    prayer: "Lord, this anger is loud. Show me what's underneath it. Help me be slow to speak and quick to listen, and don't let me give the devil a foothold.",
  },
  {
    slug: "guilty",
    word: "Ashamed",
    hue: "#f0c37a",
    label: "guilty / ashamed",
    truth: "Your sin is real, but Christ's forgiveness is bigger—confession leads to freedom, not condemnation.",
    verses: ["1 John 1:9", "Romans 8:1-2", "Psalm 51:1-12", "Psalm 103:8-14", "Isaiah 1:18"],
    story: {
      title: "The prodigal son",
      ref: "Luke 15:11-32",
      summary:
        "A son wastes everything, hits bottom, and rehearses a speech about being unworthy. But the father sees him far off, runs, embraces him, and throws a party before the speech is even finished. That's the heart of God toward a returning son.",
    },
    practice: "Name the specific thing to God out loud (Psalm 51 can be your words). If you wronged someone, take one step to make it right.",
    prayer: "Father, I've sinned against You. I won't hide it. Wash me, make me clean, and help me believe I'm forgiven because of Jesus.",
  },
  {
    slug: "failure",
    word: "Defeated",
    hue: "#ff8a3d",
    label: "like a failure",
    truth: "Failure is not final with Jesus; He restores people He still intends to use.",
    verses: ["Proverbs 24:16", "2 Corinthians 12:9-10", "Philippians 3:12-14", "Micah 7:8", "Psalm 37:23-24"],
    story: {
      title: "Peter restored by the fire",
      ref: "John 21:1-19",
      summary:
        "Peter denied Jesus three times. After the resurrection, Jesus cooks him breakfast on the beach and asks three times, 'Do you love me?'—one for each denial—then gives him a job: 'Feed my sheep.' Jesus doesn't just forgive Peter; He recommissions him.",
    },
    practice: "Write down one lesson from the failure and one small next step. Then do the step.",
    prayer: "Jesus, I blew it. Thank You that You still cook breakfast for people like me. Restore me and give me my next assignment.",
  },
  {
    slug: "lost",
    word: "Lost",
    hue: "#7dd3fc",
    label: "lost / without purpose",
    truth: "Purpose starts with Who you belong to, then shows up in faithful daily steps.",
    verses: ["Proverbs 3:5-6", "Jeremiah 29:11-13", "Ephesians 2:10", "Micah 6:8", "Psalm 32:8"],
    story: {
      title: "Moses at the burning bush",
      ref: "Exodus 3:1-14",
      summary:
        "At 80, Moses was a fugitive shepherd who figured his life had passed him by. God shows up in an ordinary bush, calls him by name, and gives him a mission. His excuse—'Who am I?'—is answered with 'I will be with you.'",
    },
    practice: "Write Micah 6:8 somewhere you'll see it. Ask: what is one just, merciful, or humble thing I can do today?",
    prayer: "Lord, I don't know where I'm going. I'll trust You with all my heart instead of my own understanding. Make my path straight.",
  },
  {
    slug: "grieving",
    word: "Grieving",
    hue: "#c4b5fd",
    label: "grieving",
    truth: "Jesus weeps with you—grief is not a lack of faith, and death does not get the last word.",
    verses: ["John 11:25-26", "Psalm 34:18", "Revelation 21:3-5", "Matthew 5:4", "1 Thessalonians 4:13-14"],
    story: {
      title: "Jesus weeps at Lazarus' tomb",
      ref: "John 11:17-44",
      summary:
        "Jesus knew He was about to raise Lazarus—and He still wept with Mary and Martha. He let Martha ask her hard question and answered with 'I am the resurrection and the life.' He grieves with you and has power over the grave.",
    },
    practice: "Give yourself permission to grieve. Write one memory you're thankful for, and let someone sit with you.",
    prayer: "Jesus, You know what it is to weep at a grave. Be close to my broken heart and hold me to the hope of resurrection.",
  },
  {
    slug: "afraid",
    word: "Afraid",
    hue: "#fde68a",
    label: "afraid",
    truth: "Courage is not the absence of fear—it is trusting God's presence more than the giant in front of you.",
    verses: ["Joshua 1:9", "Psalm 27:1-3", "Isaiah 43:1-3", "2 Timothy 1:7", "Psalm 23:1-6"],
    story: {
      title: "David and Goliath",
      ref: "1 Samuel 17:32-50",
      summary:
        "Everyone saw the size of the giant; David saw the size of his God. He remembered how God had delivered him before—the lion, the bear—and walked forward with what he had. Remembering God's past faithfulness fuels present courage.",
    },
    practice: "List three times God brought you through something before. Then take one courageous step toward what you've been avoiding.",
    prayer: "Lord, You are my light and salvation—whom shall I fear? You've been faithful before. Give me courage to face this.",
  },
  {
    slug: "tempted",
    word: "Tempted",
    hue: "#fb7185",
    label: "tempted",
    truth: "There is always a way of escape—and it usually involves running, not reasoning.",
    verses: ["1 Corinthians 10:13", "James 1:12-15", "Hebrews 4:15-16", "Psalm 119:9-11", "2 Timothy 2:22"],
    story: {
      title: "Joseph runs from Potiphar's wife",
      ref: "Genesis 39:1-12",
      summary:
        "Day after day the temptation came. Joseph's answer: 'How can I do this great wickedness and sin against God?' And when it cornered him, he didn't debate—he ran, leaving his coat behind. Sometimes faithfulness looks like fleeing.",
    },
    practice: "Identify your 'Potiphar's house'—the time, place, or device where you're weakest—and set one guardrail today. Tell a trusted friend.",
    prayer: "Jesus, You were tempted in every way and didn't sin. Show me the way out and give me the strength to take it.",
  },
  {
    slug: "weary",
    word: "Weary",
    hue: "#86efac",
    label: "weary / burned out",
    truth: "God built rest into creation; you are not a machine, and He is not a slave-driver.",
    verses: ["Matthew 11:28-30", "Psalm 23:1-3", "Galatians 6:9", "Isaiah 40:29-31", "Mark 6:30-32"],
    story: {
      title: "Jesus takes the disciples away to rest",
      ref: "Mark 6:30-44",
      summary:
        "After a busy stretch of ministry, Jesus says, 'Come away by yourselves to a quiet place and rest a while.' Even the Son of God built rest into the rhythm—and then provided abundantly when the crowd came anyway.",
    },
    practice: "Take a real Sabbath block this week—a few hours with no work and no doom-scrolling. Spend some of it outdoors.",
    prayer: "Lord, I'm running on empty. I accept Your invitation to come to You and rest. Teach me the unforced rhythms of grace.",
  },
  {
    slug: "doubting",
    word: "Doubting",
    hue: "#a3b1c6",
    label: "doubting God",
    truth: "God is not afraid of honest questions; bring them to Him rather than walking away with them.",
    verses: ["Mark 9:23-24", "Psalm 13:1-6", "John 20:24-29", "Jude 1:22", "Hebrews 11:1-6"],
    story: {
      title: "Thomas meets the risen Jesus",
      ref: "John 20:24-29",
      summary:
        "Thomas said he wouldn't believe without proof. A week later Jesus shows up and offers exactly what Thomas asked for—no shaming. Thomas responds with the highest confession in the Gospels: 'My Lord and my God!'",
    },
    practice: "Write your honest question down. Use the 'Ask' tab to explore it, and talk with a mature believer about it.",
    prayer: "Lord, I believe—help my unbelief. Meet me in my questions like You met Thomas.",
  },
  {
    slug: "discipline",
    word: "Undisciplined",
    hue: "#fbbf24",
    label: "undisciplined / want better habits",
    truth: "Godly discipline is training, not punishment—small faithful steps repeated daily shape a man.",
    verses: ["1 Timothy 4:7-8", "Hebrews 12:11-13", "1 Corinthians 9:24-27", "Proverbs 6:6-11", "Galatians 5:22-23"],
    story: {
      title: "Daniel's resolve",
      ref: "Daniel 1:8-20",
      summary:
        "As a young man in a foreign palace full of temptations, Daniel 'resolved in his heart' not to defile himself. He made a plan, asked respectfully, and tested it for ten days. Later in life he's still praying three times a day (Daniel 6:10). Resolve, plan, test, repeat.",
    },
    practice: "Pick ONE habit from the Daily Rhythm page and do a 10-day 'Daniel test' with it.",
    prayer: "Lord, I want to be a disciplined man. Give me resolve like Daniel, and let the fruit of the Spirit—including self-control—grow in me.",
  },
];

export function getFeeling(slug: string) {
  return FEELINGS.find((f) => f.slug === slug);
}

/** Short, well-known passages for "verse of the day" (rotates by date). */
export const DAILY_VERSES = [
  "Lamentations 3:22-23",
  "Psalm 46:1-3",
  "Proverbs 3:5-6",
  "Isaiah 41:10",
  "Romans 8:28",
  "Philippians 4:6-7",
  "Matthew 11:28-30",
  "Joshua 1:9",
  "Psalm 23:1-4",
  "2 Corinthians 5:17",
  "John 16:33",
  "Romans 15:13",
  "Psalm 37:4-5",
  "Galatians 2:20",
  "Micah 6:8",
  "Psalm 119:105",
  "Colossians 3:23-24",
  "James 1:2-5",
  "Psalm 34:4-8",
  "Ephesians 2:8-10",
  "Isaiah 26:3",
  "Hebrews 12:1-2",
  "Psalm 16:8-11",
  "John 15:5",
  "1 Corinthians 10:13",
  "Romans 12:1-2",
  "Proverbs 4:23",
  "Psalm 27:1",
  "Zephaniah 3:17",
  "2 Timothy 1:7",
];
