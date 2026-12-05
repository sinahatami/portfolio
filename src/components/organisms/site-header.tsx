"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useRef } from "react";
import { Button, Container } from "@/components/atoms";
import {
  Availability,
  CommandTrigger,
  ThemeToggle,
} from "@/components/molecules";
import { useCommandCenter } from "@/components/providers/command-center-provider";
import { PRIMARY_NAV, type NavItem } from "@/config/navigation";
import type { Profile } from "@/domain/portfolio";
import { useScrollProgress } from "@/hooks/use-scroll-progress";
import { useScrollSpy } from "@/hooks/use-scroll-spy";
import { useScrolled } from "@/hooks/use-scrolled";
import { cn } from "@/lib/utils";
import { MobileNav } from "./mobile-nav";

const SPY_IDS = PRIMARY_NAV.flatMap((item) =>
  item.sectionId ? [item.sectionId] : []
);

interface SiteHeaderProps {
  profile: Pick<Profile, "name" | "availability">;
}

/**
 * Clear over the night sky at the top of the page, frosted once the page
 * scrolls under it. The current section is marked with a small lamp, and a
 * thread of lamp light along its foot shows how far down the page you are.
 */
export function SiteHeader({ profile }: SiteHeaderProps) {
  const pathname = usePathname();
  const onHome = pathname === "/";
  const activeSection = useScrollSpy(SPY_IDS, onHome);
  const scrolled = useScrolled();
  const { setPaletteOpen } = useCommandCenter();
  const readingLine = useRef<HTMLSpanElement>(null);
  useScrollProgress(readingLine);

  const isActive = (item: NavItem) =>
    item.sectionId
      ? onHome && activeSection === item.sectionId
      : pathname.startsWith(item.href);

  return (
    <header
      data-print="hide"
      className={cn(
        "sticky top-0 z-40 border-b transition-[background-color,border-color,backdrop-filter] duration-300",
        scrolled
          ? "bg-night-0/85 border-hairline backdrop-blur-md backdrop-saturate-150"
          : "border-transparent bg-transparent"
      )}
    >
      <Container className="flex h-16 items-center gap-8">
        <Link
          href="/"
          className="type-title hover:text-lamp-soft shrink-0 text-[1.4375rem] leading-none transition-colors"
        >
          {profile.name}
        </Link>

        <nav aria-label="Primary" className="self-stretch max-md:hidden">
          <ul className="flex h-full items-stretch gap-1">
            {PRIMARY_NAV.map((item) => {
              const active = isActive(item);
              return (
                <li key={item.href} className="flex">
                  <Link
                    href={item.href}
                    aria-current={
                      active
                        ? item.sectionId
                          ? "location"
                          : "page"
                        : undefined
                    }
                    className={cn(
                      "relative flex items-center px-3 text-[0.9375rem] tracking-[0.01em] transition-colors",
                      "after:bg-lamp after:absolute after:bottom-2.5 after:left-1/2 after:size-[5px] after:-translate-x-1/2 after:rounded-full after:shadow-[0_0_10px_2px_rgb(255_181_71/0.7)] after:transition-[opacity,scale] after:duration-300",
                      active
                        ? "text-foreground after:scale-100 after:opacity-100"
                        : "text-muted-foreground hover:text-foreground after:scale-50 after:opacity-0"
                    )}
                  >
                    {item.label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        <div className="ml-auto flex items-center gap-2">
          <span className="mr-3 max-lg:hidden">
            <Availability availability={profile.availability} />
          </span>
          <CommandTrigger onOpen={() => setPaletteOpen(true)} />
          <ThemeToggle />
          <Button
            asChild
            variant="secondary"
            size="sm"
            className="ml-1 max-md:hidden"
          >
            <Link href="/#contact">Get in touch</Link>
          </Button>
          <MobileNav items={PRIMARY_NAV} isActive={isActive} />
        </div>
      </Container>
      <span
        ref={readingLine}
        aria-hidden
        className={cn(
          "reading-line transition-opacity duration-300",
          scrolled ? "opacity-100" : "opacity-0"
        )}
      />
    </header>
  );
}
