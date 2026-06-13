import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { NavLink } from "../NavLink";

function renderNavLink(
  to: string,
  props: Record<string, unknown> = {},
  initialEntries: string[] = ["/"]
) {
  return render(
    <MemoryRouter initialEntries={initialEntries}>
      <NavLink to={to} {...props}>
        Link Text
      </NavLink>
    </MemoryRouter>
  );
}

describe("NavLink", () => {
  it("renders an anchor element with children", () => {
    renderNavLink("/about");
    const link = screen.getByText("Link Text");
    expect(link).toBeInTheDocument();
    expect(link.tagName).toBe("A");
  });

  it("applies the base className", () => {
    renderNavLink("/about", { className: "base-class" });
    expect(screen.getByText("Link Text")).toHaveClass("base-class");
  });

  it("applies activeClassName when the route is active", () => {
    renderNavLink("/current", { activeClassName: "active" }, ["/current"]);
    expect(screen.getByText("Link Text")).toHaveClass("active");
  });

  it("does not apply activeClassName when the route is inactive", () => {
    renderNavLink("/other", { activeClassName: "active" }, ["/somewhere-else"]);
    expect(screen.getByText("Link Text")).not.toHaveClass("active");
  });

  it("passes the correct href", () => {
    renderNavLink("/target");
    expect(screen.getByText("Link Text")).toHaveAttribute("href", "/target");
  });
});
