/**
 * Environment access in one place. Values are read lazily (functions, not
 * constants) so a missing variable never crashes a module at import time;
 * consumers decide how to degrade instead.
 */
export const siteEnv = {
  baseUrl: () => process.env["NEXT_PUBLIC_BASE_URL"] || "http://localhost:3000",
  googleVerificationId: () => process.env["GOOGLE_VERIFICATION_ID"],
  appVersion: () => process.env["NEXT_PUBLIC_APP_VERSION"] || "0.0.0",
  /** Vercel sets VERCEL=1; its analytics scripts exist only there. */
  onVercel: () => process.env["VERCEL"] === "1",
};

/**
 * The content editor (Keystatic). NEXT_PUBLIC_KEYSTATIC_STORAGE=github saves
 * edits as commits through Keystatic's GitHub App, which also signs editors
 * in; anything else saves files on disk. Read with dot access so Next.js
 * inlines it into the editor's client code.
 */
export const cmsEnv = {
  storage: (): "github" | "local" =>
    process.env.NEXT_PUBLIC_KEYSTATIC_STORAGE === "github" ? "github" : "local",
  /**
   * Open in development. In production only with GitHub storage: saving to
   * disk can't work on a deployed site, and GitHub mode requires sign-in.
   */
  enabled: () =>
    process.env.NODE_ENV === "development" || cmsEnv.storage() === "github",
};

declare global {
  namespace NodeJS {
    interface ProcessEnv {
      NEXT_PUBLIC_KEYSTATIC_STORAGE?: string;
    }
  }
}

export const serverEnv = {
  githubToken: () => process.env["GITHUB_TOKEN"] || undefined,
  resendApiKey: () => process.env["RESEND_API_KEY"] || undefined,
  adminEmail: () => process.env["ADMIN_EMAIL"] || "",
  fromEmail: () => process.env["FROM_EMAIL"] || "",
};
