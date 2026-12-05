import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { ThemeToggle, Tooltip } from "@/components/molecules";
import { THEME_SCRIPT, THEME_STORAGE_KEY } from "@/config/theme";

const root = document.documentElement;

afterEach(() => {
  root.dataset["theme"] = "dark";
  localStorage.clear();
});

describe("ThemeToggle", () => {
  it("switches between night and day and remembers the choice", async () => {
    render(<ThemeToggle />);

    fireEvent.click(screen.getByRole("button", { name: "Switch to day" }));

    expect(root.dataset["theme"]).toBe("light");
    expect(localStorage.getItem(THEME_STORAGE_KEY)).toBe("light");
    fireEvent.click(
      await screen.findByRole("button", { name: "Switch to night" })
    );
    expect(root.dataset["theme"]).toBe("dark");
    expect(localStorage.getItem(THEME_STORAGE_KEY)).toBe("dark");
  });
});

describe("theme script", () => {
  // The same string the layout puts in <head>, run as the browser would.
  const run = () => new Function(THEME_SCRIPT)() as void;

  it("applies a remembered day before the page paints", () => {
    localStorage.setItem(THEME_STORAGE_KEY, "light");
    run();
    expect(root.dataset["theme"]).toBe("light");
    expect(root.style.colorScheme).toBe("light");
  });

  it("keeps the night without a valid choice", () => {
    localStorage.setItem(THEME_STORAGE_KEY, "sepia");
    run();
    expect(root.dataset["theme"]).toBe("dark");
  });
});

describe("Tooltip", () => {
  const setup = () => {
    const user = userEvent.setup();
    render(
      <Tooltip content="Copy email address">
        <button type="button">Copy</button>
      </Tooltip>
    );
    return { user, button: screen.getByRole("button", { name: "Copy" }) };
  };

  it("shows after a moment under a mouse, and Escape closes it", async () => {
    const { user, button } = setup();

    await user.hover(button);
    expect(screen.queryByRole("tooltip")).toBeNull();
    expect(await screen.findByRole("tooltip")).toHaveTextContent(
      "Copy email address"
    );

    await user.keyboard("{Escape}");
    expect(screen.queryByRole("tooltip")).toBeNull();
  });

  it("shows at once for keyboard focus and closes on blur", async () => {
    const { user } = setup();

    await user.tab();
    expect(await screen.findByRole("tooltip")).toBeInTheDocument();

    await user.tab();
    expect(screen.queryByRole("tooltip")).toBeNull();
  });

  it("describes the control only when asked", async () => {
    const user = userEvent.setup();
    render(
      <Tooltip content="Source: Iran EIT" describe>
        <a href="#note-1" aria-label="Note 1">
          1
        </a>
      </Tooltip>
    );

    await user.tab();
    await screen.findByRole("tooltip");

    expect(
      screen.getByRole("link", { name: "Note 1" })
    ).toHaveAccessibleDescription("Source: Iran EIT");
  });
});
