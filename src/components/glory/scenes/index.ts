import type { Scene, Transition } from "../core";
import { bloom, decode, dissolve, glitch, melt, morph } from "../transitions";
import { circuit } from "./circuit";
import { dove } from "./dove";
import { golgotha } from "./golgotha";
import { lamp } from "./lamp";
import { tomb } from "./tomb";
import { waters } from "./waters";

export const SCENES = { lamp, golgotha, tomb, waters, circuit, dove } satisfies Record<string, () => Scene>;
export type SceneId = keyof typeof SCENES;

/** The full reel, in order: light, the cross, the empty tomb, rest, the board held together, the Spirit. */
export const REEL: SceneId[] = ["lamp", "golgotha", "tomb", "waters", "circuit", "dove"];

/** How each scene hands over to the one after it. */
export const EXITS: Record<SceneId, () => Transition> = {
  lamp: () => dissolve(2),
  golgotha: melt,
  tomb: decode,
  waters: glitch,
  circuit: morph,
  dove: bloom,
};

export const META = Object.fromEntries(
  (Object.keys(SCENES) as SceneId[]).map((id) => {
    const s = SCENES[id]();
    return [id, { title: s.title, words: s.words, ref: s.ref }];
  }),
) as Record<SceneId, { title: string; words: string; ref: string }>;
