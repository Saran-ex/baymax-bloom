import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import LoginPage from "../LoginPage";

const mockNavigate = vi.fn();
vi.mock("react-router-dom", async () => {
  const actual = await vi.importActual("react-router-dom");
  return { ...actual, useNavigate: () => mockNavigate };
});

function renderLogin() {
  return render(
    <MemoryRouter>
      <LoginPage />
    </MemoryRouter>
  );
}

describe("LoginPage", () => {
  beforeEach(() => {
    mockNavigate.mockClear();
  });

  it("renders the welcome heading", () => {
    renderLogin();
    expect(screen.getByText("Welcome Back")).toBeInTheDocument();
  });

  it("renders email and password inputs", () => {
    renderLogin();
    expect(screen.getByPlaceholderText("Email")).toBeInTheDocument();
    expect(screen.getByPlaceholderText("Password")).toBeInTheDocument();
  });

  it("renders the Sign In button", () => {
    renderLogin();
    expect(screen.getByRole("button", { name: /sign in/i })).toBeInTheDocument();
  });

  it("updates email input value", () => {
    renderLogin();
    const emailInput = screen.getByPlaceholderText("Email") as HTMLInputElement;
    fireEvent.change(emailInput, { target: { value: "test@example.com" } });
    expect(emailInput.value).toBe("test@example.com");
  });

  it("updates password input value", () => {
    renderLogin();
    const passwordInput = screen.getByPlaceholderText("Password") as HTMLInputElement;
    fireEvent.change(passwordInput, { target: { value: "secret123" } });
    expect(passwordInput.value).toBe("secret123");
  });

  it("toggles password visibility", () => {
    renderLogin();
    const passwordInput = screen.getByPlaceholderText("Password") as HTMLInputElement;
    expect(passwordInput.type).toBe("password");

    // The toggle button is the sibling button inside the password field wrapper
    const toggleButtons = screen.getAllByRole("button");
    const toggleBtn = toggleButtons.find(
      (btn) => btn.getAttribute("type") === "button"
    );
    expect(toggleBtn).toBeDefined();
    fireEvent.click(toggleBtn!);
    expect(passwordInput.type).toBe("text");
  });

  it("navigates to /home after form submission", async () => {
    vi.useFakeTimers();
    renderLogin();
    const emailInput = screen.getByPlaceholderText("Email");
    const passwordInput = screen.getByPlaceholderText("Password");
    fireEvent.change(emailInput, { target: { value: "test@example.com" } });
    fireEvent.change(passwordInput, { target: { value: "password" } });

    const submitBtn = screen.getByRole("button", { name: /sign in/i });
    fireEvent.click(submitBtn);

    vi.advanceTimersByTime(1300);
    expect(mockNavigate).toHaveBeenCalledWith("/home");
    vi.useRealTimers();
  });

  it("displays Baymax quote", () => {
    renderLogin();
    expect(
      screen.getByText(
        /I cannot deactivate until you say you are satisfied with your care/
      )
    ).toBeInTheDocument();
  });
});
