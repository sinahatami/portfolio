import {
  act,
  fireEvent,
  render,
  screen,
  waitFor,
} from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { toast } from "react-toastify";
import { CopyButton, LocalTime } from "@/components/molecules";
import { BackToTop } from "@/components/organisms/back-to-top";
import { LanternCursor } from "@/components/organisms/lantern-cursor";
import { CommandCenterProvider } from "@/components/providers/command-center-provider";
import { timeZone } from "@/content/fields";

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: vi.fn() }),
  usePathname: () => "/",
}));
vi.mock("react-toastify", () => ({
  toast: { success: vi.fn(), error: vi.fn(), info: vi.fn() },
}));

const scrollTo = (y: number) => {
  Object.defineProperty(window, "scrollY", { value: y, configurable: true });
  act(() => {
    window.dispatchEvent(new Event("scroll"));
  });
};

describe("BackToTop", () => {
  afterEach(() => scrollTo(0));

  it("appears once the first screen has scrolled away and goes back up", async () => {
    render(
      <CommandCenterProvider profile={{ email: "a@b.co", socials: [] }}>
        <BackToTop />
      </CommandCenterProvider>
    );
    const button = screen.getByRole("button", { name: "Back to top" });
    expect(button).toHaveAttribute("data-visible", "false");

    scrollTo(window.innerHeight * 2);
    await waitFor(() => expect(button).toHaveAttribute("data-visible", "true"));

    await userEvent.click(button);
    expect(window.scrollTo).toHaveBeenCalledWith({
      top: 0,
      behavior: "smooth",
    });
  });
});

describe("CopyButton", () => {
  const stubClipboard = (writeText: () => Promise<void>) =>
    Object.defineProperty(navigator, "clipboard", {
      value: { writeText: vi.fn(writeText) },
      configurable: true,
    });

  it("copies a path as a full link and confirms it", async () => {
    stubClipboard(() => Promise.resolve());
    render(
      <CopyButton
        value="/blog/a-post"
        label="Copy link"
        confirmation="Link copied"
      />
    );

    fireEvent.click(screen.getByRole("button", { name: "Copy link" }));

    await waitFor(() =>
      expect(screen.getByRole("button", { name: "Copied" })).toBeInTheDocument()
    );
    expect(navigator.clipboard.writeText).toHaveBeenCalledWith(
      `${window.location.origin}/blog/a-post`
    );
    expect(toast.success).toHaveBeenCalledWith(
      "Link copied",
      expect.anything()
    );
  });

  it("shows the text to copy by hand when the browser refuses", async () => {
    stubClipboard(() => Promise.reject(new Error("denied")));
    render(
      <CopyButton
        appearance="icon"
        value="someone@example.com"
        label="Copy email address"
        confirmation="Email address copied"
      />
    );

    fireEvent.click(screen.getByRole("button", { name: "Copy email address" }));

    await waitFor(() =>
      expect(toast.error).toHaveBeenCalledWith(
        expect.stringContaining("someone@example.com")
      )
    );
  });
});

describe("LocalTime", () => {
  afterEach(() => vi.useRealTimers());

  it("tells the time where I am, in 24-hour time", () => {
    vi.useFakeTimers({ toFake: ["Date", "setInterval", "clearInterval"] });
    // 20:40 UTC in January is 21:40 in Rome (CET, UTC+1).
    vi.setSystemTime(new Date("2026-01-15T20:40:00Z"));

    const { container } = render(
      <LocalTime timeZone="Europe/Rome" place="Genoa" />
    );

    expect(container).toHaveTextContent("It's 21:40 in Genoa.");
    expect(screen.getByText("21:40")).toHaveAttribute("dateTime", "21:40");
  });

  it("accepts only real time zones in the content", () => {
    expect(timeZone.safeParse("Europe/Rome").success).toBe(true);
    expect(timeZone.safeParse("Genoa").success).toBe(false);
  });
});

describe("LanternCursor", () => {
  const pointer = (type: string, target: EventTarget, x = 0, y = 0) => {
    const event = new MouseEvent(type, {
      clientX: x,
      clientY: y,
      bubbles: true,
    });
    Object.defineProperty(event, "pointerType", { value: "mouse" });
    act(() => {
      target.dispatchEvent(event);
    });
  };

  it("stays dark without a fine pointer or with reduced motion", () => {
    const { container } = render(<LanternCursor />);
    pointer("pointermove", window, 120, 80);
    expect(container.querySelector(".lantern-ring")).not.toHaveAttribute(
      "data-shown"
    );
  });

  it("follows a mouse and opens over things you can act on", () => {
    vi.mocked(window.matchMedia).mockImplementationOnce(
      (query: string) =>
        ({
          matches: true,
          media: query,
          addEventListener: vi.fn(),
          removeEventListener: vi.fn(),
        }) as unknown as MediaQueryList
    );
    const { container } = render(
      <>
        <LanternCursor />
        <a href="#projects">Projects</a>
        <input aria-label="Name" />
      </>
    );
    const ring = container.querySelector<HTMLElement>(".lantern-ring");

    pointer("pointermove", window, 120, 80);
    expect(ring).toHaveAttribute("data-shown", "true");
    expect(ring?.style.transform).toContain("120px, 80px");

    pointer("pointerover", screen.getByRole("link", { name: "Projects" }));
    expect(ring).toHaveAttribute("data-over", "action");

    pointer("pointerover", screen.getByRole("textbox", { name: "Name" }));
    expect(ring).toHaveAttribute("data-over", "text");
  });
});
