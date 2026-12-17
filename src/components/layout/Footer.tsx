export default function Footer() {
  return (
    <footer className="mt-auto border-t-2 border-ink bg-cream">
      <div className="mx-auto flex w-full max-w-6xl flex-col items-center justify-between gap-1 px-4 py-4 sm:flex-row sm:px-6">
        <p className="mono-label text-ink-soft">
          ORBIT® — Gear for your everyday universe · Demo store, no real payments
        </p>
        <p className="text-sm font-medium">
          Made with <span aria-hidden="true">❤️</span>
          <span className="sr-only">love</span> by Sameer Kumar
        </p>
      </div>
    </footer>
  );
}
