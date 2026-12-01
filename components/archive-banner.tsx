// Shown on every page of the v3 archive so visitors know they're looking at an old version.
export default function ArchiveBanner() {
  return (
    <div className="fixed bottom-4 left-1/2 -translate-x-1/2 z-50 max-w-[calc(100%-2rem)]">
      <div className="flex items-center gap-3 rounded-full border border-white/15 bg-black/75 px-4 py-2 text-xs sm:text-sm text-zinc-300 shadow-lg backdrop-blur">
        <span className="whitespace-nowrap">
          Archived <span className="text-[#10B981] font-semibold">v3</span> · Feb 2025 – Dec 2026
        </span>
        <a
          href="https://calebseely.com"
          className="whitespace-nowrap font-medium text-[#8DB7F5] hover:text-white transition-colors"
        >
          Current site →
        </a>
      </div>
    </div>
  );
}
