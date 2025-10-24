import { ChefHat } from "lucide-react";
import { ThemeToggle } from "@/components/theme-toggle";
import { Link, useLocation } from "wouter";
import { Button } from "@/components/ui/button";

export function Header() {
  const [location] = useLocation();

  return (
    <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container flex h-16 items-center justify-between px-4 md:px-6">
        <Link href="/" data-testid="link-home">
          <div className="flex items-center gap-2 cursor-pointer hover-elevate rounded-lg px-3 py-2 -ml-3">
            <ChefHat className="h-6 w-6 text-primary" />
            <span className="font-heading font-bold text-lg">AI Recipe Generator</span>
          </div>
        </Link>

        <nav className="flex items-center gap-1 md:gap-2">
          <Link href="/">
            <Button
              variant={location === "/" ? "secondary" : "ghost"}
              size="sm"
              className="px-2 md:px-3"
              data-testid="button-nav-home"
            >
              <span className="hidden sm:inline">Generate</span>
              <span className="sm:hidden">Gen</span>
            </Button>
          </Link>
          <Link href="/favorites">
            <Button
              variant={location === "/favorites" ? "secondary" : "ghost"}
              size="sm"
              className="px-2 md:px-3"
              data-testid="button-nav-favorites"
            >
              <span className="hidden sm:inline">Favorites</span>
              <span className="sm:hidden">Fav</span>
            </Button>
          </Link>
          <Link href="/shopping-list">
            <Button
              variant={location === "/shopping-list" ? "secondary" : "ghost"}
              size="sm"
              className="px-2 md:px-3"
              data-testid="button-nav-shopping-list"
            >
              <span className="hidden sm:inline">Shopping List</span>
              <span className="sm:hidden">List</span>
            </Button>
          </Link>
          <ThemeToggle />
        </nav>
      </div>
    </header>
  );
}
