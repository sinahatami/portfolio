import type { Profile } from "@/domain/portfolio";
import type { SectionLink } from "@/config/navigation";
import type { AppCommand, CommandEnvironment } from "./types";

/** The profile fields commands use: the email and the social links. */
export type CommandProfile = Pick<Profile, "email" | "socials">;

interface CommandSources {
  sections: readonly SectionLink[];
  profile: CommandProfile;
}

/** Factory that assembles the full command registry for an environment. */
export function buildCommands(
  env: CommandEnvironment,
  { sections, profile }: CommandSources
): AppCommand[] {
  const navigation: AppCommand[] = sections.map((section) => ({
    id: `go-${section.id}`,
    label: section.label,
    group: "Go to",
    icon: "hash",
    keywords: [...section.aliases],
    voicePhrases: [section.label, ...section.aliases].flatMap((phrase) => [
      phrase,
      `go to ${phrase}`,
      `show ${phrase}`,
      `view ${phrase}`,
    ]),
    run: () => env.navigate(`/#${section.id}`),
  }));

  const actions: AppCommand[] = [
    {
      id: "back-to-top",
      label: "Back to top",
      group: "Go to",
      icon: "arrow-up",
      keywords: ["top", "start", "scroll up", "beginning"],
      voicePhrases: [
        "back to top",
        "back to the top",
        "go to top",
        "go to the top",
        "scroll to top",
        "scroll to the top",
        "top of the page",
      ],
      run: env.scrollToTop,
    },
    {
      id: "read-writing",
      label: "Read the blog",
      group: "Go to",
      icon: "book",
      keywords: ["articles", "writing", "posts"],
      voicePhrases: ["open blog", "go to blog", "show articles"],
      run: () => env.navigate("/blog"),
    },
    {
      id: "copy-email",
      label: "Copy email address",
      group: "Actions",
      icon: "copy",
      keywords: ["contact", "mail", profile.email],
      voicePhrases: ["copy email"],
      run: () => env.copyText(profile.email, "Email address copied"),
    },
    {
      id: "send-email",
      label: "Send an email",
      group: "Actions",
      icon: "mail",
      keywords: ["contact", "write", "hire"],
      voicePhrases: ["send email", "write an email"],
      run: () => env.openExternal(`mailto:${profile.email}`),
    },
    {
      id: "print",
      label: "Print resume",
      group: "Actions",
      icon: "printer",
      keywords: ["cv", "pdf", "resume", "print"],
      voicePhrases: ["print resume", "print"],
      run: env.print,
    },
  ];

  const day = env.theme === "light";
  actions.push({
    id: "toggle-theme",
    label: day ? "Switch to night" : "Switch to day",
    group: "Actions",
    icon: day ? "moon" : "sun",
    keywords: ["theme", "light", "dark", "day", "night", "mode"],
    voicePhrases: [
      "switch theme",
      "change theme",
      day ? "switch to night" : "switch to day",
      day ? "night mode" : "day mode",
      day ? "dark mode" : "light mode",
    ],
    run: env.toggleTheme,
  });

  if (env.voiceSupported) {
    actions.push({
      id: "toggle-voice",
      label: env.isListening ? "Stop voice control" : "Start voice control",
      group: "Actions",
      icon: env.isListening ? "mic-off" : "mic",
      keywords: ["voice", "speech", "microphone"],
      voicePhrases: ["stop listening", "stop voice"],
      run: env.toggleVoice,
    });
  }

  const links: AppCommand[] = profile.socials.map((social) => ({
    id: `open-${social.id}`,
    label: `Open ${social.label}`,
    group: "Links",
    icon: social.id,
    keywords: [social.handle],
    voicePhrases: [`open ${social.label}`],
    run: () => env.openExternal(social.url),
  }));

  return [...navigation, ...actions, ...links];
}
