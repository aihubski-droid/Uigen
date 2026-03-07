import { test, expect, afterEach } from "vitest";
import { render, screen, cleanup } from "@testing-library/react";
import { ToolCallBadge, getToolLabel } from "../ToolCallBadge";

afterEach(() => {
  cleanup();
});

// --- getToolLabel unit tests ---

test("getToolLabel: str_replace_editor create", () => {
  expect(getToolLabel("str_replace_editor", { command: "create", path: "/App.jsx" })).toBe("Creating App.jsx");
});

test("getToolLabel: str_replace_editor str_replace", () => {
  expect(getToolLabel("str_replace_editor", { command: "str_replace", path: "/components/Button.jsx" })).toBe("Editing Button.jsx");
});

test("getToolLabel: str_replace_editor insert", () => {
  expect(getToolLabel("str_replace_editor", { command: "insert", path: "/components/Card.jsx" })).toBe("Editing Card.jsx");
});

test("getToolLabel: str_replace_editor view", () => {
  expect(getToolLabel("str_replace_editor", { command: "view", path: "/App.jsx" })).toBe("Reading App.jsx");
});

test("getToolLabel: str_replace_editor undo_edit", () => {
  expect(getToolLabel("str_replace_editor", { command: "undo_edit", path: "/App.jsx" })).toBe("Undoing edit in App.jsx");
});

test("getToolLabel: file_manager rename", () => {
  expect(getToolLabel("file_manager", { command: "rename", path: "/old.jsx", new_path: "/new.jsx" })).toBe("Renaming old.jsx → new.jsx");
});

test("getToolLabel: file_manager delete", () => {
  expect(getToolLabel("file_manager", { command: "delete", path: "/components/Old.jsx" })).toBe("Deleting Old.jsx");
});

test("getToolLabel: unknown tool falls back to tool name", () => {
  expect(getToolLabel("some_unknown_tool", {})).toBe("some_unknown_tool");
});

// --- ToolCallBadge render tests ---

test("ToolCallBadge shows done state with green dot when result is present", () => {
  const { container } = render(
    <ToolCallBadge
      toolInvocation={{
        state: "result",
        toolName: "str_replace_editor",
        args: { command: "create", path: "/App.jsx" },
        result: "File created: /App.jsx",
      }}
    />
  );

  expect(screen.getByText("Creating App.jsx")).toBeDefined();
  expect(container.querySelector(".bg-emerald-500")).toBeDefined();
  expect(container.querySelector(".animate-spin")).toBeNull();
});

test("ToolCallBadge shows spinner when not yet done", () => {
  const { container } = render(
    <ToolCallBadge
      toolInvocation={{
        state: "call",
        toolName: "str_replace_editor",
        args: { command: "str_replace", path: "/components/Button.jsx" },
      }}
    />
  );

  expect(screen.getByText("Editing Button.jsx")).toBeDefined();
  expect(container.querySelector(".animate-spin")).toBeDefined();
  expect(container.querySelector(".bg-emerald-500")).toBeNull();
});

test("ToolCallBadge shows spinner for partial-call state", () => {
  const { container } = render(
    <ToolCallBadge
      toolInvocation={{
        state: "partial-call",
        toolName: "file_manager",
        args: { command: "delete", path: "/old.jsx" },
      }}
    />
  );

  expect(screen.getByText("Deleting old.jsx")).toBeDefined();
  expect(container.querySelector(".animate-spin")).toBeDefined();
});

test("ToolCallBadge renders file_manager rename label", () => {
  render(
    <ToolCallBadge
      toolInvocation={{
        state: "result",
        toolName: "file_manager",
        args: { command: "rename", path: "/foo.jsx", new_path: "/bar.jsx" },
        result: { success: true },
      }}
    />
  );

  expect(screen.getByText("Renaming foo.jsx → bar.jsx")).toBeDefined();
});
