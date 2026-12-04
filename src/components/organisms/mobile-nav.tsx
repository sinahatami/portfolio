"use client";

import * as Dialog from "@radix-ui/react-dialog";
import Link from "next/link";
import { useState } from "react";
import { Button, Icon } from "@/components/atoms";
import type { NavItem } from "@/config/navigation";
import { cn } from "@/lib/utils";

interface MobileNavProps {
  items: NavItem[];
  isActive: (item: NavItem) => boolean;
}

export function MobileNav({ items, isActive }: MobileNavProps) {
  const [open, setOpen] = useState(false);

  return (
    <Dialog.Root open={open} onOpenChange={setOpen}>
      <Dialog.Trigger asChild>
        <Button
          variant="ghost"
          size="icon"
          className="md:hidden"
          aria-label="Open menu"
        >
          <Icon name="menu" />
        </Button>
      </Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-black/60 backdrop-blur-[2px] md:hidden" />
        <Dialog.Content className="bg-night-0/95 fixed inset-x-0 top-0 z-50 border-b border-white/[0.06] px-5 pt-4 pb-8 shadow-[0_30px_80px_-20px_rgb(0_0_0/0.8)] backdrop-blur-md md:hidden">
          <div className="flex items-center justify-between">
            <Dialog.Title className="text-muted-foreground text-sm">
              Menu
            </Dialog.Title>
            <Dialog.Close asChild>
              <Button variant="ghost" size="icon" aria-label="Close menu">
                <Icon name="x" />
              </Button>
            </Dialog.Close>
          </div>
          <Dialog.Description className="sr-only">
            Jump to a section of the site.
          </Dialog.Description>
          <nav aria-label="Mobile">
            <ul className="mt-2 grid">
              {items.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    onClick={() => setOpen(false)}
                    className={cn(
                      "type-title border-border flex items-center justify-between border-b py-3.5 text-[1.75rem] leading-tight",
                      isActive(item) ? "text-lamp-soft" : "text-foreground"
                    )}
                  >
                    {item.label}
                    {isActive(item) ? (
                      <span
                        aria-hidden
                        className="bg-lamp size-1.5 rounded-full shadow-[0_0_10px_2px_rgb(255_181_71/0.7)]"
                      />
                    ) : null}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
          <Button asChild size="lg" className="mt-7 w-full">
            <Link href="/#contact" onClick={() => setOpen(false)}>
              Get in touch
            </Link>
          </Button>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
