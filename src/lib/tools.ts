import {
  BookMarked,
  BookOpenText,
  Feather,
  Footprints,
  MessageCircle,
  ScrollText,
  Waypoints,
  type LucideIcon,
} from "lucide-react";

export type Tool = "explain" | "context" | "crossrefs" | "apply" | "reflect" | "ask" | "intro";

export const TOOLS: { id: Tool; label: string; icon: LucideIcon }[] = [
  { id: "explain", label: "Explain", icon: BookOpenText },
  { id: "context", label: "Context", icon: ScrollText },
  { id: "crossrefs", label: "Connect", icon: Waypoints },
  { id: "apply", label: "Live it", icon: Footprints },
  { id: "reflect", label: "Reflect", icon: Feather },
  { id: "ask", label: "Ask", icon: MessageCircle },
];

export const INTRO_TOOL = { id: "intro" as const, label: "The book", icon: BookMarked };

export const toolMeta = (id: Tool) => (id === "intro" ? INTRO_TOOL : TOOLS.find((t) => t.id === id)!);
