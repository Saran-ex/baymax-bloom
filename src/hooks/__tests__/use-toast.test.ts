import { describe, it, expect, beforeEach } from "vitest";
import { reducer } from "../use-toast";

type ToasterToast = { id: string; open?: boolean; title?: string };

function makeState(toasts: ToasterToast[] = []) {
  return { toasts };
}

describe("use-toast reducer", () => {
  describe("ADD_TOAST", () => {
    it("prepends a new toast", () => {
      const state = makeState();
      const next = reducer(state, {
        type: "ADD_TOAST",
        toast: { id: "1", title: "Hello" } as ToasterToast,
      });
      expect(next.toasts).toHaveLength(1);
      expect(next.toasts[0].id).toBe("1");
    });

    it("limits toasts to TOAST_LIMIT (1)", () => {
      const state = makeState([{ id: "old", title: "Old" } as ToasterToast]);
      const next = reducer(state, {
        type: "ADD_TOAST",
        toast: { id: "new", title: "New" } as ToasterToast,
      });
      expect(next.toasts).toHaveLength(1);
      expect(next.toasts[0].id).toBe("new");
    });
  });

  describe("UPDATE_TOAST", () => {
    it("updates matching toast by id", () => {
      const state = makeState([{ id: "1", title: "Before" } as ToasterToast]);
      const next = reducer(state, {
        type: "UPDATE_TOAST",
        toast: { id: "1", title: "After" },
      });
      expect(next.toasts[0].title).toBe("After");
    });

    it("leaves non-matching toasts unchanged", () => {
      const state = makeState([{ id: "1", title: "Keep" } as ToasterToast]);
      const next = reducer(state, {
        type: "UPDATE_TOAST",
        toast: { id: "999", title: "Nope" },
      });
      expect(next.toasts[0].title).toBe("Keep");
    });
  });

  describe("DISMISS_TOAST", () => {
    it("sets open=false for a specific toast", () => {
      const state = makeState([
        { id: "1", open: true } as ToasterToast,
      ]);
      const next = reducer(state, { type: "DISMISS_TOAST", toastId: "1" });
      expect(next.toasts[0].open).toBe(false);
    });

    it("sets open=false for all toasts when no id given", () => {
      const state = makeState([
        { id: "1", open: true } as ToasterToast,
      ]);
      const next = reducer(state, { type: "DISMISS_TOAST" });
      expect(next.toasts.every((t) => t.open === false)).toBe(true);
    });
  });

  describe("REMOVE_TOAST", () => {
    it("removes a specific toast by id", () => {
      const state = makeState([
        { id: "1" } as ToasterToast,
        { id: "2" } as ToasterToast,
      ]);
      const next = reducer(state, { type: "REMOVE_TOAST", toastId: "1" });
      expect(next.toasts).toHaveLength(1);
      expect(next.toasts[0].id).toBe("2");
    });

    it("removes all toasts when no id given", () => {
      const state = makeState([
        { id: "1" } as ToasterToast,
        { id: "2" } as ToasterToast,
      ]);
      const next = reducer(state, { type: "REMOVE_TOAST" });
      expect(next.toasts).toHaveLength(0);
    });
  });
});
