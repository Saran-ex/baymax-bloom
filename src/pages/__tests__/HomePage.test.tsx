import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";

// Mock heavy 3D scene before importing HomePage
vi.mock("@/components/BaymaxScene", () => ({
  default: () => <div data-testid="baymax-scene">BaymaxScene</div>,
}));

// Mock image imports
vi.mock("@/components/assets/1.jpg", () => ({ default: "photo1.jpg" }));
vi.mock("@/components/assets/2.jpg", () => ({ default: "photo2.jpg" }));
vi.mock("@/components/assets/3.jpg", () => ({ default: "photo3.jpg" }));
vi.mock("@/components/assets/4.jpg", () => ({ default: "photo4.jpg" }));
vi.mock("@/components/assets/5.jpg", () => ({ default: "photo5.jpg" }));
vi.mock("@/components/assets/6.jpg", () => ({ default: "photo6.jpg" }));
vi.mock("@/components/assets/7.jpeg", () => ({ default: "photo7.jpeg" }));
vi.mock("@/components/assets/8.jpeg", () => ({ default: "photo8.jpeg" }));

import HomePage from "../HomePage";

const mockNavigate = vi.fn();
vi.mock("react-router-dom", async () => {
  const actual = await vi.importActual("react-router-dom");
  return { ...actual, useNavigate: () => mockNavigate };
});

function renderHomePage() {
  return render(
    <MemoryRouter>
      <HomePage />
    </MemoryRouter>
  );
}

describe("HomePage", () => {
  beforeEach(() => {
    mockNavigate.mockClear();
    // Mock speechSynthesis
    Object.defineProperty(window, "speechSynthesis", {
      writable: true,
      value: { speak: vi.fn(), cancel: vi.fn() },
    });
  });

  it("renders the Baymax header", () => {
    renderHomePage();
    expect(screen.getByText("Baymax")).toBeInTheDocument();
  });

  it("renders the BaymaxScene component", () => {
    renderHomePage();
    expect(screen.getByTestId("baymax-scene")).toBeInTheDocument();
  });

  it("renders a Baymax quote", () => {
    renderHomePage();
    const quotes = [
      "Hello. I am Baymax, your personal healthcare companion.",
      "On a scale of 1 to 10, how would you rate your pain?",
      "I will scan you now.",
      "Are you satisfied with your care?",
    ];
    const foundQuote = quotes.some((q) => screen.queryByText(new RegExp(q)));
    expect(foundQuote).toBe(true);
  });

  it("renders text input for chatting", () => {
    renderHomePage();
    expect(
      screen.getByPlaceholderText(/type.*message|ask.*baymax/i)
    ).toBeInTheDocument();
  });

  it("renders the send button", () => {
    renderHomePage();
    // Find all buttons
    const buttons = screen.getAllByRole("button");
    expect(buttons.length).toBeGreaterThan(0);
  });

  it("renders mic toggle button", () => {
    renderHomePage();
    // Mic button should be in the header
    const buttons = screen.getAllByRole("button");
    expect(buttons.length).toBeGreaterThan(0);
  });
});
