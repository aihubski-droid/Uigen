"use client";

import { Loader2 } from "lucide-react";

interface StrReplaceArgs {
  command: "view" | "create" | "str_replace" | "insert" | "undo_edit";
  path: string;
}

interface FileManagerArgs {
  command: "rename" | "delete";
  path: string;
  new_path?: string;
}

interface ToolInvocation {
  state: "partial-call" | "call" | "result";
  toolName: string;
  args: Record<string, unknown>;
  result?: unknown;
}

interface ToolCallBadgeProps {
  toolInvocation: ToolInvocation;
}

function getFileName(path: string | undefined): string {
  if (!path) return "";
  return path.split("/").filter(Boolean).pop() || path;
}

export function getToolLabel(toolName: string, args: Record<string, unknown>): string {
  if (toolName === "str_replace_editor") {
    const { command, path } = args as StrReplaceArgs;
    const fileName = getFileName(path);
    switch (command) {
      case "create":     return `Creating ${fileName}`;
      case "str_replace":
      case "insert":     return `Editing ${fileName}`;
      case "view":       return `Reading ${fileName}`;
      case "undo_edit":  return `Undoing edit in ${fileName}`;
    }
  }

  if (toolName === "file_manager") {
    const { command, path, new_path } = args as FileManagerArgs;
    const fileName = getFileName(path);
    switch (command) {
      case "rename": {
        const newFileName = new_path ? getFileName(new_path) : new_path;
        return `Renaming ${fileName} → ${newFileName}`;
      }
      case "delete": return `Deleting ${fileName}`;
    }
  }

  return toolName;
}

export function ToolCallBadge({ toolInvocation }: ToolCallBadgeProps) {
  const { toolName, args, state, result } = toolInvocation;
  const isDone = state === "result" && result != null;
  const label = getToolLabel(toolName, args);

  return (
    <div className="inline-flex items-center gap-2 mt-2 px-3 py-1.5 bg-neutral-50 rounded-lg text-xs font-mono border border-neutral-200">
      {isDone ? (
        <div className="w-2 h-2 rounded-full bg-emerald-500" />
      ) : (
        <Loader2 className="w-3 h-3 animate-spin text-blue-600" />
      )}
      <span className="text-neutral-700">{label}</span>
    </div>
  );
}
