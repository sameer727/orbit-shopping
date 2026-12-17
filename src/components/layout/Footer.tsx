export default function Footer() {
  return (
    <footer className="mt-auto border-t border-border-subtle bg-canvas">
      <div className="mx-auto flex w-full max-w-6xl flex-col items-center justify-between gap-1.5 px-4 py-5 text-[13px] text-ink-secondary sm:flex-row sm:px-6">
        <p className="flex items-center gap-2">
          <span className="inline-flex items-center" aria-hidden="true">
            <svg width="14" height="14" viewBox="0 0 64 64">
              <circle cx="32" cy="32" r="10" fill="#FF542E" />
              <ellipse
                cx="32"
                cy="32"
                rx="26"
                ry="10"
                fill="none"
                stroke="#F5F2EB"
                strokeWidth="4"
                transform="rotate(-24 32 32)"
              />
            </svg>
          </span>
          ORBIT — thoughtfully designed technology for everyday life. Demo store, no real
          payments.
        </p>
        <p className="font-medium text-ink">
          Made with <span aria-hidden="true">❤️</span>
          <span className="sr-only">love</span> by Sameer Kumar
        </p>
      </div>
    </footer>
  );
}
