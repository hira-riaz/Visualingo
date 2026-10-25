import { Link } from "@tanstack/react-router";

export function Header() {
  return (
    <header className="sticky top-0 z-10 border-b border-border bg-background/80 backdrop-blur">
      <div className="mx-auto flex max-w-3xl items-center justify-between px-4 py-3">
        <Link
          to="/"
          className="text-xl font-bold tracking-tight text-foreground"
        >
          visualingo
        </Link>
        <nav className="flex items-center gap-3">
          <Link
            to="/progress"
            className="rounded-full bg-secondary px-4 py-2 text-sm font-bold text-secondary-foreground transition-colors hover:bg-lilac-line"
          >
            Progress
          </Link>
          <span
           
            aria-hidden="false"
          />
        </nav>
      </div>
    </header>
  );
}
