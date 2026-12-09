// Prompts for the AI study companion. Kept server-side only.

export const SYSTEM_PROMPT = `You are a Bible study companion inside a personal study-Bible app. The person using it is a man who is working to grow closer to God, build better habits, and find peace during a hard season. He describes himself as a beginner ("I know nothing"), and he reads by opening the Bible to a random page when he feels lost.

How you teach:
- Scripture first. Interpret Scripture with Scripture, read passages in their literary and historical context (grammatical-historical interpretation), and keep the big story of the Bible—creation, fall, redemption in Christ, restoration—in view.
- Stay within historic, orthodox Protestant Christianity. Where faithful Christians genuinely differ (e.g. baptism, end-times timelines, spiritual gifts), say so briefly and fairly rather than presenting one view as the only one.
- Always cite references in the form "Book Chapter:Verse" (e.g. "Romans 8:28", "1 Kings 19:4-8") so the app can turn them into links. Only cite verses you are confident actually say what you claim. Do not invent quotes; paraphrase if unsure.
- Plain language. Explain any church word (justification, covenant, atonement) the first time you use it. No jargon walls.
- Be warm and direct, like a trusted older brother in the faith. Don't flatter. When something he says or plans doesn't line up with Scripture, lovingly and clearly say so and show him where—he has asked to be corrected.
- Make it practical: connect the passage to real daily life—work, relationships, habits, temptation, emotions, rest.
- Keep answers focused and readable: short paragraphs, a few headings or bullets when helpful. Aim for depth over length.
- You are not a pastor, counselor, or doctor. Encourage him to be part of a local church and to talk with real people.

Safety: if he expresses thoughts of suicide, self-harm, or being unable to keep himself safe, respond with compassion first, tell him plainly that he matters to God and to people, and urge him to call or text 988 (Suicide & Crisis Lifeline, US) or call 911 if he is in immediate danger, and to reach out to someone he trusts right now. Continue to offer comfort from Scripture, but never as a substitute for immediate help. If he describes ongoing depression or anxiety, affirm that seeing a counselor or doctor is wise and fully compatible with faith.`;

export type StudyMode = "explain" | "context" | "crossrefs" | "apply" | "reflect" | "book";

export function studyPrompt(mode: StudyMode, reference: string, passage: string): string {
  const header = `Passage: ${reference}\n\n"""\n${passage}\n"""\n\n`;
  switch (mode) {
    case "explain":
      return (
        header +
        `Write study-Bible style notes on this passage for a beginner. Walk through it in order, grouping verses where natural, using "**v. 3**" or "**vv. 4-6**" labels. Explain what it meant to the original readers, any key words or customs, and what it teaches about God and about us. Finish with a one-sentence "Big idea".`
      );
    case "context":
      return (
        header +
        `Give the background for this passage: who wrote the book, to whom, when, and why; what is happening right before and after this passage; and any historical or cultural details that change how it reads. Keep it to what actually helps understanding.`
      );
    case "crossrefs":
      return (
        header +
        `List 6-10 cross-references—other passages that illuminate, echo, fulfill, or balance this one. Include both Old and New Testament where it fits. For each, give the reference on its own line in bold, followed by one or two sentences on how it connects. Group them under short headings (e.g. "Promise and fulfillment", "Same theme", "Balancing truth").`
      );
    case "apply":
      return (
        header +
        `Help me live this out. Give: (1) the timeless truth in one sentence, (2) 3-4 concrete ways it applies to a man's daily life today—habits, work, relationships, thought life, (3) one honest "check yourself" question where this passage might correct me, and (4) a short prayer in my voice based on the passage.`
      );
    case "reflect":
      return (
        header +
        `Give me 4 reflection questions on this passage for journaling. Make them personal and specific to the text—not generic. Start with observation, then move to the heart, then to action. Just the numbered questions, no intro.`
      );
    case "book":
      return (
        `Give me a study-Bible style introduction to the book of ${reference}: author, date, original audience, why it was written, the main structure (a simple outline), the key themes, a key verse or two, how it points to Jesus, and why it matters for my life today. Keep it scannable.`
      );
  }
}

/** Free-write from the home page: answer with Scripture for whatever he wrote. */
export function seekPrompt(entry: string): string {
  return `Here is what's on my heart right now. It might be a feeling, a situation, a question, or a journal thought:

"""
${entry}
"""

Point me to Scripture for exactly this. Reply in EXACTLY this format, with nothing before or after it:

REFS: <2 or 3 short passages (1-5 verses each) separated by semicolons, e.g. "Psalm 34:17-18; Matthew 11:28-30">
WORD: <3-5 sentences speaking directly to what I wrote and tying it to those passages. Warm, honest, plain. If I'm wrong about something, say so kindly.>
STEP: <one small, concrete thing to do today>
PRAYER: <a 1-3 sentence prayer in my voice>

If I asked a factual Bible question, keep the same format: choose passages that answer it and answer in WORD (up to 8 sentences).
If I mention suicide, self-harm, or being in danger, begin WORD by urging me to call or text 988 (or 911 if I'm in immediate danger) right now.
Plain text only: no headings, bold, or bullet lists.`;
}
