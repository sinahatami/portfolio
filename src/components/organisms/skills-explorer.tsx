"use client";

import { useState } from "react";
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

const WINDOW = {
  1: "border-[rgb(255_196_110/0.16)] bg-[linear-gradient(180deg,rgb(255_196_110/0.09),rgb(255_150_60/0.03)),#0b1534] text-foreground",
  2: "border-[rgb(255_196_110/0.42)] bg-[linear-gradient(180deg,rgb(255_196_110/0.3),rgb(255_150_60/0.12)),#0b1534] text-white shadow-[0_0_18px_rgb(255_170_70/0.16)]",
  3: "border-[#ffd58f] bg-[linear-gradient(180deg,#ffd58f,#f0a54a)] text-[#241500] shadow-[0_0_28px_rgb(255_170_70/0.35)]",
} as const;

/**
 * Skills as the lit windows of a building at night: each window is a skill,
 * and the more roles and projects used it, the brighter it burns. Choosing
 * one lists that evidence, with links, underneath.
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

  return (
    <div>
      <ul
        aria-label="Skills, brighter where used more"
        className="grid grid-cols-[repeat(auto-fill,minmax(9.25rem,1fr))] gap-2"
      >
        {shown.map((skill) => {
          const level = glow(skill.count);
          const isSelected = skill.name === selected;
          return (
            <li key={skill.name}>
              <button
                type="button"
                aria-pressed={isSelected}
                aria-label={`${skill.name}, ${plural(skill.count, "use")}`}
                onClick={() => setSelected(skill.name)}
                className={cn(
                  "relative isolate flex min-h-16 w-full items-end justify-between gap-2 rounded-[2px] border px-3 py-2.5 text-left text-[0.9375rem] leading-tight transition-[filter,box-shadow] duration-300 hover:brightness-125",
                  "before:absolute before:inset-y-0 before:left-1/2 before:-z-10 before:w-px before:bg-[rgb(4_9_23/0.35)]",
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
