import { test, expect, describe, beforeEach } from "vitest";
import { VirtualFileSystem } from "@/lib/file-system";
import { buildFileManagerTool } from "@/lib/tools/file-manager";

describe("buildFileManagerTool", () => {
  let fs: VirtualFileSystem;
  let tool: ReturnType<typeof buildFileManagerTool>;

  beforeEach(() => {
    fs = new VirtualFileSystem();
    tool = buildFileManagerTool(fs);
    fs.createFileWithParents("/App.jsx", 'export default function App() {}');
    fs.createFileWithParents("/src/utils.ts", 'export const foo = 1;');
  });

  describe("rename command", () => {
    test("renames a file successfully", async () => {
      const result = await tool.execute({ command: "rename", path: "/App.jsx", new_path: "/Main.jsx" });
      expect(result).toHaveProperty("success", true);
      expect(fs.readFile("/Main.jsx")).toBeDefined();
    });

    test("returns success message with old and new path", async () => {
      const result = await tool.execute({ command: "rename", path: "/App.jsx", new_path: "/Main.jsx" });
      expect((result as { message: string }).message).toContain("/App.jsx");
      expect((result as { message: string }).message).toContain("/Main.jsx");
    });

    test("returns failure when file does not exist", async () => {
      const result = await tool.execute({ command: "rename", path: "/nonexistent.jsx", new_path: "/other.jsx" });
      expect(result).toHaveProperty("success", false);
    });

    test("returns error when new_path is not provided", async () => {
      const result = await tool.execute({ command: "rename", path: "/App.jsx" });
      expect(result).toHaveProperty("success", false);
      expect((result as { error: string }).error).toContain("new_path is required");
    });
  });

  describe("delete command", () => {
    test("deletes a file successfully", async () => {
      const result = await tool.execute({ command: "delete", path: "/App.jsx" });
      expect(result).toHaveProperty("success", true);
    });

    test("returns success message with path", async () => {
      const result = await tool.execute({ command: "delete", path: "/App.jsx" });
      expect((result as { message: string }).message).toContain("/App.jsx");
    });

    test("returns failure when file does not exist", async () => {
      const result = await tool.execute({ command: "delete", path: "/nonexistent.jsx" });
      expect(result).toHaveProperty("success", false);
    });

    test("returns error message on failure", async () => {
      const result = await tool.execute({ command: "delete", path: "/nonexistent.jsx" });
      expect((result as { error: string }).error).toContain("/nonexistent.jsx");
    });
  });
});
