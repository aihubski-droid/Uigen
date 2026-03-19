import { test, expect, vi, afterEach } from "vitest";
import { render, screen, fireEvent, cleanup } from "@testing-library/react";
import { AuthDialog } from "../AuthDialog";

vi.mock("@/hooks/use-auth", () => ({
  useAuth: () => ({
    signIn: vi.fn().mockResolvedValue({ success: true }),
    signUp: vi.fn().mockResolvedValue({ success: true }),
    isLoading: false,
  }),
}));

afterEach(() => {
  cleanup();
});

test("renders sign-in form by default", () => {
  render(<AuthDialog open={true} onOpenChange={vi.fn()} />);
  expect(screen.getByText("Welcome back")).toBeDefined();
});

test("renders sign-up form when defaultMode is signup", () => {
  render(<AuthDialog open={true} onOpenChange={vi.fn()} defaultMode="signup" />);
  expect(screen.getByText("Create an account")).toBeDefined();
});

test("switches to sign-up form when 'Sign up' link is clicked", async () => {
  render(<AuthDialog open={true} onOpenChange={vi.fn()} />);

  fireEvent.click(screen.getByRole("button", { name: /sign up/i }));

  expect(screen.getByText("Create an account")).toBeDefined();
});

test("switches back to sign-in form when 'Sign in' link is clicked", async () => {
  render(<AuthDialog open={true} onOpenChange={vi.fn()} defaultMode="signup" />);

  fireEvent.click(screen.getByRole("button", { name: /sign in/i }));

  expect(screen.getByText("Welcome back")).toBeDefined();
});

test("calls onOpenChange(false) when sign in succeeds", async () => {
  const onOpenChange = vi.fn();
  render(<AuthDialog open={true} onOpenChange={onOpenChange} />);

  fireEvent.submit(screen.getByRole("button", { name: /sign in/i }).closest("form")!);

  await vi.waitFor(() => expect(onOpenChange).toHaveBeenCalledWith(false));
});

test("does not render when open is false", () => {
  render(<AuthDialog open={false} onOpenChange={vi.fn()} />);
  expect(screen.queryByText("Welcome back")).toBeNull();
});
