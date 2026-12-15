
import {
  Clapperboard,
  ArrowUpRight,
  Sparkles,
  Mail,
} from "lucide-react";

export default function Footer() {
  const footerGroups = [
    {
      title: "Product",
      links: [
        ["Features", "/#features"],
        ["How It Works", "/#how-it-works"],
        ["AI Clip Discovery", "/#ai-clip-discovery"],
        ["Smart Editing", "/#smart-editing"],
        ["Pricing", "/#pricing"],
        ["FAQ", "/#faq"],
      ],
    },
    {
      title: "Explore",
      links: [
        ["Who Can Use ClipsChips?", "/#use-cases"],
        ["Team Collaboration", "/#team-collaboration"],
        ["Secure Workspace", "/#secure-workspace"],
        ["Social Publishing", "/#social-publishing"],
      ],
    },
    {
      title: "Account & Legal",
      links: [
        ["Get Started", "/register"],
        ["Login", "/login"],
        ["Privacy Policy", "/privacy-policy"],
        ["Terms & Conditions", "/terms"],
        ["Refund Policy", "/refund-policy"],
      ],
    },
  ];

  return (
    <footer className="border-t border-white/10 bg-[#08080d] px-5 pb-8 pt-16">
      <div className="mx-auto grid max-w-7xl gap-12 sm:grid-cols-2 lg:grid-cols-4">
        {/* Brand */}
        <div>
          <a href="/" className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-violet-500/10">
              <Clapperboard className="h-6 w-6 text-violet-400" />
            </div>

            <span className="text-xl font-bold text-white">
              Clips<span className="text-violet-400">Chips</span>
            </span>
          </a>

          <p className="mt-5 max-w-xs text-sm leading-7 text-zinc-400">
            Turn long videos into meaningful short clips with AI-assisted
            discovery, transcript-based analysis, and creator-controlled editing.
          </p>

          <a
            href="/register"
            className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-violet-400 transition hover:text-violet-300"
          >
            Start Creating
            <ArrowUpRight className="h-4 w-4" />
          </a>
        </div>

        {/* Footer navigation */}
        {footerGroups.map((group) => (
          <div key={group.title}>
            <h3 className="font-semibold text-white">
              {group.title}
            </h3>

            <ul className="mt-5 space-y-4">
              {group.links.map(([label, href]) => (
                <li key={label}>
                  <a
                    href={href}
                    className="text-sm text-zinc-400 transition hover:text-white"
                  >
                    {label}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>

      {/* Bottom footer */}
      <div className="mx-auto mt-14 flex max-w-7xl flex-col items-center justify-between gap-4 border-t border-white/10 pt-7 text-center sm:flex-row sm:text-left">
        <p className="text-xs text-zinc-500">
          © {new Date().getFullYear()} ClipsChips. All rights reserved.
        </p>

        <p className="flex items-center gap-2 text-xs text-zinc-500">
          <Sparkles className="h-3.5 w-3.5 text-violet-400" />
          Make more from every video.
        </p>
      </div>
    </footer>
  );
}
