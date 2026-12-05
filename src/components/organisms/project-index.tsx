"use client";

import * as Dialog from "@radix-ui/react-dialog";
import { useEffect, useState } from "react";
import { Button, Icon, TextLink } from "@/components/atoms";
import { ChoiceChips, CopyButton, EmptyState } from "@/components/molecules";
import type { YearMonth } from "@/domain/portfolio";
import { formatYearMonth } from "@/lib/dates";
import {
  PROJECT_DOMAIN_LABELS,
  filterProjects,
  projectFilterOptions,
  type ProjectFilter,
  type ProjectWithActivity,
} from "@/lib/projects";
import { cn } from "@/lib/utils";

interface ProjectIndexProps {
  projects: ProjectWithActivity[];
  /** How many projects to show before "Show all". */
  initialCount?: number;
}

/** In the full list, the first projects get wide cards. */
const FEATURED = 2;

export function ProjectIndex({
  projects,
  initialCount = 7,
}: ProjectIndexProps) {
  const [filter, setFilter] = useState<ProjectFilter>("all");
  const [expanded, setExpanded] = useState(false);
  const [revealId, setRevealId] = useState<string | null>(null);
  const [openId, setOpenId] = useState<string | null>(null);

  // Deep links like #project-wildfire (e.g. from the skills section) reveal
  // the project even when it is filtered out or collapsed.
  useEffect(() => {
    const onHashChange = () => {
      const id = window.location.hash.replace(/^#project-/, "");
      if (id === window.location.hash || !projects.some((p) => p.id === id))
        return;
      setFilter("all");
      setExpanded(true);
      setRevealId(id);
    };
    onHashChange();
    window.addEventListener("hashchange", onHashChange);
    return () => window.removeEventListener("hashchange", onHashChange);
  }, [projects]);

  useEffect(() => {
    if (!revealId) return;
    const element = document.getElementById(`project-${revealId}`);
    element?.scrollIntoView({ block: "start", behavior: "instant" });
    element?.focus({ preventScroll: true });
    setRevealId(null);
  }, [revealId]);

  const matching = filterProjects(projects, filter);
  const visible = expanded ? matching : matching.slice(0, initialCount);
  const hiddenCount = matching.length - visible.length;
  const options = projectFilterOptions(projects);
  const featured = filter === "all" ? FEATURED : 0;
  const open = projects.find((project) => project.id === openId) ?? null;

  return (
    <div>
      <ChoiceChips
        label="Filter projects by area"
        options={options}
        value={filter}
        onChange={(value) => {
          setFilter(value);
          setExpanded(false);
        }}
        className="mb-8"
      />

      {visible.length === 0 ? (
        <EmptyState
          title="No projects in this area yet"
          description="Choose another area to see more work."
        />
      ) : (
        <ul className="border-border grid grid-flow-dense border-t border-l sm:grid-cols-2 lg:grid-cols-3">
          {visible.map((project, index) => (
            <li
              key={project.id}
              id={`project-${project.id}`}
              tabIndex={-1}
              className={cn(
                "sweep target:animate-mark border-border focus-visible:outline-ring border-r border-b outline-offset-2",
                index < featured && "sm:col-span-2"
              )}
            >
              <ProjectCard
                project={project}
                featured={index < featured}
                onOpen={() => setOpenId(project.id)}
              />
            </li>
          ))}
        </ul>
      )}

      {hiddenCount > 0 || expanded ? (
        <div className="mt-8" data-print="hide">
          <Button
            variant="secondary"
            onClick={() => setExpanded((value) => !value)}
          >
            {expanded
              ? "Show fewer projects"
              : `Show all ${matching.length} projects`}
            <Icon
              name="chevron-down"
              className={expanded ? "rotate-180" : undefined}
            />
          </Button>
        </div>
      ) : null}

      <ProjectSheet project={open} onClose={() => setOpenId(null)} />
    </div>
  );
}

const areasOf = (project: ProjectWithActivity) =>
  project.domains.map((domain) => PROJECT_DOMAIN_LABELS[domain]).join(", ");

const updatedOn = (activity: NonNullable<ProjectWithActivity["activity"]>) =>
  formatYearMonth(activity.updatedAt.slice(0, 7) as YearMonth);

/**
 * A project as a card: its areas, the title (which opens the full story),
 * what it does, what it's built with, and the links.
 */
function ProjectCard({
  project,
  featured,
  onOpen,
}: {
  project: ProjectWithActivity;
  featured: boolean;
  onOpen: () => void;
}) {
  return (
    <article
      className={cn(
        "flex h-full flex-col gap-3.5 px-6 py-7 md:px-7 md:py-8",
        featured &&
          "bg-[linear-gradient(160deg,var(--color-card-tint),transparent_60%)]"
      )}
    >
      <p className="text-lamp-soft text-[0.8125rem] tracking-[0.02em]">
        <span className="sr-only">Areas: </span>
        {areasOf(project)}
      </p>
      <h3
        className={cn(
          "type-title leading-[1.08] text-balance",
          featured
            ? "text-[clamp(2.125rem,3.6vw,3.375rem)]"
            : "text-[clamp(1.625rem,2.3vw,2.125rem)]"
        )}
      >
        <button
          type="button"
          onClick={onOpen}
          aria-haspopup="dialog"
          className="hover:text-lamp-soft text-left transition-colors"
        >
          {project.title}
        </button>
      </h3>
      <p
        className={cn(
          "text-muted-foreground print:line-clamp-none",
          featured ? "line-clamp-5 max-w-[56ch] text-lg" : "line-clamp-4"
        )}
      >
        {project.description}
      </p>
      <p className="text-dim mt-auto pt-2 text-sm">
        <span className="sr-only">Built with: </span>
        {project.stack.join(", ")}
      </p>
      <div className="flex flex-wrap items-baseline justify-between gap-x-5 gap-y-2 text-[0.9375rem]">
        <p className="flex flex-wrap gap-x-5 gap-y-1">
          <TextLink href={project.sourceUrl} showExternalIcon={false}>
            Source code
            <span className="sr-only"> for {project.title}</span>
          </TextLink>
          {project.liveUrl ? (
            <TextLink href={project.liveUrl} showExternalIcon={false}>
              Live site
              <span className="sr-only"> of {project.title}</span>
            </TextLink>
          ) : null}
        </p>
        {project.activity ? (
          <p className="text-dim text-sm">
            {project.activity.language
              ? `${project.activity.language}, updated `
              : "Updated "}
            <time dateTime={project.activity.updatedAt}>
              {updatedOn(project.activity)}
            </time>
          </p>
        ) : null}
      </div>
    </article>
  );
}

/** The full story of a project, in a sheet from the right. */
function ProjectSheet({
  project,
  onClose,
}: {
  project: ProjectWithActivity | null;
  onClose: () => void;
}) {
  return (
    <Dialog.Root
      open={project !== null}
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
    >
      <Dialog.Portal>
        <Dialog.Overlay className="bg-scrim fixed inset-0 z-50 backdrop-blur-[3px] motion-safe:animate-[fade-in_0.3s_ease-out]" />
        <Dialog.Content className="bg-night-1 border-border fixed inset-y-0 right-0 z-50 w-full max-w-[40rem] overflow-y-auto border-l px-6 pt-6 pb-12 shadow-[-40px_0_120px_var(--color-shadow)] focus:outline-none motion-safe:animate-[sheet-in_0.45s_cubic-bezier(0.2,0.8,0.2,1)] sm:px-12 sm:pt-9">
          {project ? (
            <>
              <div className="flex justify-end">
                <Dialog.Close asChild>
                  <Button variant="secondary" size="sm">
                    Close
                  </Button>
                </Dialog.Close>
              </div>
              <p className="text-lamp-soft mt-10 text-sm tracking-[0.02em]">
                {areasOf(project)}
              </p>
              <Dialog.Title className="type-display mt-3 text-[clamp(2.5rem,5vw,3.75rem)] leading-[1.02] text-balance">
                {project.title}
              </Dialog.Title>
              <Dialog.Description className="text-muted-foreground mt-6 text-lg leading-relaxed">
                {project.description}
              </Dialog.Description>
              <dl className="border-border mt-8 grid grid-cols-[7.5rem_minmax(0,1fr)] gap-x-5 gap-y-3 border-t pt-6 text-[0.9375rem]">
                <dt className="text-dim">Built with</dt>
                <dd>{project.stack.join(", ")}</dd>
                {project.activity?.language ? (
                  <>
                    <dt className="text-dim">Language</dt>
                    <dd>{project.activity.language}</dd>
                  </>
                ) : null}
                {project.activity ? (
                  <>
                    <dt className="text-dim">Updated</dt>
                    <dd>
                      <time dateTime={project.activity.updatedAt}>
                        {updatedOn(project.activity)}
                      </time>
                    </dd>
                  </>
                ) : null}
              </dl>
              <div className="mt-9 flex flex-wrap items-center gap-x-7 gap-y-4">
                <Button asChild size="lg">
                  <a
                    href={project.sourceUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    Open the source code
                    <span className="sr-only"> (opens in a new tab)</span>
                  </a>
                </Button>
                {project.liveUrl ? (
                  <TextLink href={project.liveUrl}>Open the live site</TextLink>
                ) : null}
                <CopyButton
                  value={`/#project-${project.id}`}
                  label="Copy link"
                  confirmation="Link to the project copied"
                  icon="link"
                />
              </div>
            </>
          ) : null}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
