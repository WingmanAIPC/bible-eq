import { Phone } from "lucide-react";

export default function CrisisNote() {
  return (
    <a
      href="tel:988"
      className="mx-auto mt-16 flex w-fit items-center gap-2 rounded-full border border-line px-4 py-2 text-muted transition hover:border-line-strong hover:text-ink"
    >
      <Phone size={13} />
      <span className="font-mono text-[0.68rem] uppercase tracking-[0.12em]">
        In crisis? Call or text <b className="text-ink">988</b>
      </span>
    </a>
  );
}
