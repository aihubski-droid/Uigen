import { test, expect, describe, beforeEach } from "vitest";
import { VirtualFileSystem } from "@/lib/file-system";
import { buildStrReplaceTool } from "@/lib/tools/str-replace";

describe("buildStrReplaceTool", () => {
  let fs: VirtualFileSystem;
  let tool: ReturnType<typeof buildStrReplaceTool>;

  beforeEach(() => {
    fs = new VirtualFileSystem();
    tool = buildStrReplaceTool(fs);
  });

  test("has the correct tool id", () => {
    expect(tool.id).toBe("str_replace_editor");
  });

  describe("create command", () => {
    test("creates a new file with content", async () => {
      await tool.execute({ command: "create", path: "/App.jsx", file_text: "export default function App() {}" });
      expect(fs.readFile("/App.jsx")).toBe("export default function App() {}");
    });

    test("creates a file with empty string when file_text is omitted", async () => {
      await tool.execute({ command: "create", path: "/empty.js" });
      expect(fs.readFile("/empty.js")).toBe("");
    });

    test("creates parent directories as needed", async () => {
      await tool.execute({ command: "create", path: "/src/components/Button.jsx", file_text: "export default function Button() {}" });
      expect(fs.readFile("/src/components/Button.jsx")).toBe("export default function Button() {}");
    });
  });

  describe("view command", () => {
    beforeEach(async () => {
      await tool.execute({ command: "create", path: "/App.jsx", file_text: "line1\nline2\nline3" });
    });

    test("views the full file content", async () => {
      const result = await tool.execute({ command: "view", path: "/App.jsx" });
      expect(result).toContain("line1");
      expect(result).toContain("line2");
      expect(result).toContain("line3");
    });

    test("views a specific range", async () => {
      const result = await tool.execute({ command: "view", path: "/App.jsx", view_range: [1, 2] });
      expect(result).toContain("line1");
      expect(result).toContain("line2");
    });
  });

  describe("str_replace command", () => {
    beforeEach(async () => {
      await tool.execute({ command: "create", path: "/App.jsx", file_text: 'const x = "hello";' });
    });

    test("replaces text in a file", async () => {
      await tool.execute({ command: "str_replace", path: "/App.jsx", old_str: "hello", new_str: "world" });
      expect(fs.readFile("/App.jsx")).toContain("world");
      expect(fs.readFile("/App.jsx")).not.toContain("hello");
    });

    test("uses empty string for old_str when omitted", async () => {
      const result = await tool.execute({ command: "str_replace", path: "/App.jsx", new_str: "new" });
      expect(result).toBeDefined();
    });

    test("uses empty string for new_str when omitted", async () => {
      await tool.execute({ command: "str_replace", path: "/App.jsx", old_str: '"hello"', new_str: undefined });
      const content = fs.readFile("/App.jsx");
      expect(content).not.toContain('"hello"');
    });
  });

  describe("insert command", () => {
    beforeEach(async () => {
      await tool.execute({ command: "create", path: "/App.jsx", file_text: "line1\nline3" });
    });

    test("inserts text at specified line", async () => {
      await tool.execute({ command: "insert", path: "/App.jsx", insert_line: 1, new_str: "line2" });
      const content = fs.readFile("/App.jsx");
      expect(content).toContain("line2");
    });

    test("defaults to line 0 when insert_line is omitted", async () => {
      const result = await tool.execute({ command: "insert", path: "/App.jsx", new_str: "inserted" });
      expect(result).toBeDefined();
    });
  });

  describe("undo_edit command", () => {
    test("returns an error message", async () => {
      const result = await tool.execute({ command: "undo_edit", path: "/App.jsx" });
      expect(result).toContain("not supported");
    });
  });
});
