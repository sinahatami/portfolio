"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { Button, Icon, TextLink } from "@/components/atoms";
import type { RankedSkill } from "@/lib/skills";
import { cn } from "@/lib/utils";

interface SkillsExplorerProps {
  /** Skills with evidence, most-used first. */
  skills: RankedSkill[];
  /** Skills in the toolkit that no listed role or project uses yet. */
  unused: string[];
  /** Windows shown before "Show all"; all of them by default. */
  initialCount?: number;
}

const plural = (count: number, word: string) =>
  `${count} ${word}${count === 1 ? "" : "s"}`;

/** How brightly a window burns: a skill used in more places burns brighter. */
const glow = (count: number) => (count >= 6 ? 3 : count >= 3 ? 2 : 1);

/** When each window switches on, scattered so they don't light in order. */
const switchOnDelay = (index: number) => Math.round(((index * 7919) % 97) * 11);

/** The last window's delay, plus its flicker, plus a moment. */
const LIGHTS_MS = 96 * 11 + 600 + 150;

/** Each level's window style (`.window-1` to `.window-3` in globals.css). */
const WINDOW = {
  1: "window-1",
  2: "window-2",
  3: "window-3",
} as const;

/**
 * Skills as the lit windows of a building at night: each window is a skill,
 * and the more roles and projects used it, the brighter it burns. Choosing
 * one lists that evidence, with links, underneath. The first time the
 * windows scroll into view they switch on one by one, like a building at
 * dusk; with reduced motion, or if they're on screen from the start, they
 * are simply lit.
 */
export function SkillsExplorer({
  skills,
  unused,
  initialCount,
}: SkillsExplorerProps) {
  const [selected, setSelected] = useState(skills[0]?.name ?? null);
  const [expanded, setExpanded] = useState(false);
  const limit = initialCount ?? skills.length;
  const shown = expanded ? skills : skills.slice(0, limit);
  const current = skills.find((skill) => skill.name === selected);
  const list = useRef<HTMLUListElement>(null);

  useEffect(() => {
    const element = list.current;
    if (
      !element ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      return;
    }
    let first = true;
    let timer = 0;
    // The observer's first report says where the windows start, without
    // forcing a layout while the page is still loading.
    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[entries.length - 1];
        if (!entry) return;
        if (first) {
          first = false;
          if (entry.isIntersecting) observer.disconnect();
          else element.dataset["lights"] = "off";
          return;
        }
        if (entry.intersectionRatio < 0.2) return;
        observer.disconnect();
        element.dataset["lights"] = "on";
        // Once every window is on, drop the animation so hover works again.
        timer = window.setTimeout(() => {
          element.dataset["lights"] = "lit";
        }, LIGHTS_MS);
      },
      { threshold: [0, 0.2] }
    );
    observer.observe(element);
    return () => {
      observer.disconnect();
      window.clearTimeout(timer);
    };
  }, []);

  return (
    <div>
      <ul
        ref={list}
        aria-label="Skills, brighter where used more"
        className="grid grid-cols-[repeat(auto-fill,minmax(9.25rem,1fr))] gap-2"
      >
        {shown.map((skill, index) => {
          const level = glow(skill.count);
          const isSelected = skill.name === selected;
          return (
            <li key={skill.name}>
              <button
                type="button"
                aria-pressed={isSelected}
                aria-label={`${skill.name}, ${plural(skill.count, "use")}`}
                onClick={() => setSelected(skill.name)}
                style={{ "--on": `${switchOnDelay(index)}ms` } as CSSProperties}
                className={cn(
                  "skill-window relative isolate flex min-h-16 w-full items-end justify-between gap-2 rounded-[2px] border px-3 py-2.5 text-left text-[0.9375rem] leading-tight transition-[filter,box-shadow] duration-300 hover:brightness-125",
                  "before:absolute before:inset-y-0 before:left-1/2 before:-z-10 before:w-px before:bg-[var(--mullion)]",
                  WINDOW[level],
                  isSelected &&
                    "shadow-[0_0_0_2px_var(--color-lamp),0_0_36px_4px_rgb(255_180_80/0.45)]"
                )}
              >
                <span>{skill.name}</span>
                <span
                  aria-hidden
                  className={cn(
                    "tabular text-xs font-medium",
                    level === 3 ? "text-[#3a2400]" : "text-lamp-soft"
                  )}
                >
                  {skill.count}
                </span>
              </button>
            </li>
          );
        })}
      </ul>

      {skills.length > limit ? (
        <div className="mt-6" data-print="hide">
          <Button
            variant="secondary"
            onClick={() => setExpanded((value) => !value)}
          >
            {expanded
              ? "Show fewer skills"
              : `Show all ${skills.length} skills`}
            <Icon
              name="chevron-down"
              className={expanded ? "rotate-180" : undefined}
            />
          </Button>
        </div>
      ) : null}

      <div aria-live="polite" className="mt-12">
        {current ? <SkillEvidence skill={current} /> : null}
      </div>

      {unused.length > 0 ? (
        <p className="text-dim mt-8 max-w-[70ch] text-[0.9375rem]">
          Also in the toolkit, not yet on a listed role or project:{" "}
          {unused.join(", ")}.
        </p>
      ) : null}
    </div>
  );
}

function SkillEvidence({ skill }: { skill: RankedSkill }) {
  const { roles, projects } = skill.usage;
  return (
    <div className="border-border grid gap-x-12 gap-y-6 border-t pt-7 md:grid-cols-[minmax(0,0.9fr)_minmax(0,0.8fr)_minmax(0,2.3fr)]">
      <div>
        <h3 className="type-title text-[2.25rem] leading-none">{skill.name}</h3>
        <p className="text-muted-foreground mt-2">
          {plural(roles.length, "role")} and{" "}
          {plural(projects.length, "project")}
        </p>
      </div>
      <EvidenceList
        title="Roles"
        items={roles.map((role) => ({
          ...role,
          href: `#experience-${role.id}`,
        }))}
      />
      <EvidenceList
        title="Projects"
        items={projects.map((project) => ({
          ...project,
          href: `#project-${project.id}`,
        }))}
      />
    </div>
  );
}

function EvidenceList({
  title,
  items,
}: {
  title: string;
  items: { id: string; label: string; href: string }[];
}) {
  if (items.length === 0) return <div />;
  return (
    <div>
      <h4 className="text-dim text-[0.9375rem]">{title}</h4>
      <ul className="mt-2 flex flex-wrap gap-x-5 gap-y-1.5">
        {items.map((item) => (
          <li key={item.id}>
            <TextLink href={item.href}>{item.label}</TextLink>
          </li>
        ))}
      </ul>
    </div>
  );
}
