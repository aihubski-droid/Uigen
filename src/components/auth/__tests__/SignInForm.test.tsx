import { test, expect, vi, afterEach } from "vitest";
import { render, screen, fireEvent, cleanup } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { SignInForm } from "../SignInForm";

const mockSignIn = vi.fn();
vi.mock("@/hooks/use-auth", () => ({
  useAuth: () => ({
    signIn: mockSignIn,
    signUp: vi.fn(),
    isLoading: false,
  }),
}));

afterEach(() => {
  cleanup();
  mockSignIn.mockReset();
});

test("renders email and password fields", () => {
  render(<SignInForm />);
  expect(screen.getByLabelText("Email")).toBeDefined();
  expect(screen.getByLabelText("Password")).toBeDefined();
});

test("renders the Sign In button", () => {
  render(<SignInForm />);
  expect(screen.getByRole("button", { name: /sign in/i })).toBeDefined();
});

test("calls signIn with email and password on submit", async () => {
  mockSignIn.mockResolvedValue({ success: true });
  render(<SignInForm />);

  await userEvent.type(screen.getByLabelText("Email"), "user@example.com");
  await userEvent.type(screen.getByLabelText("Password"), "password123");
  fireEvent.submit(screen.getByRole("button").closest("form")!);

  expect(mockSignIn).toHaveBeenCalledWith("user@example.com", "password123");
});

test("calls onSuccess when sign in succeeds", async () => {
  mockSignIn.mockResolvedValue({ success: true });
  const onSuccess = vi.fn();
  render(<SignInForm onSuccess={onSuccess} />);

  await userEvent.type(screen.getByLabelText("Email"), "user@example.com");
  await userEvent.type(screen.getByLabelText("Password"), "password123");
  fireEvent.submit(screen.getByRole("button").closest("form")!);

  await vi.waitFor(() => expect(onSuccess).toHaveBeenCalledOnce());
});

test("shows error message when sign in fails", async () => {
  mockSignIn.mockResolvedValue({ success: false, error: "Invalid credentials" });
  render(<SignInForm />);

  await userEvent.type(screen.getByLabelText("Email"), "user@example.com");
  await userEvent.type(screen.getByLabelText("Password"), "wrongpass");
  fireEvent.submit(screen.getByRole("button").closest("form")!);

  await vi.waitFor(() => expect(screen.getByText("Invalid credentials")).toBeDefined());
});

test("shows fallback error when sign in fails without error message", async () => {
  mockSignIn.mockResolvedValue({ success: false });
  render(<SignInForm />);

  fireEvent.submit(screen.getByRole("button").closest("form")!);

  await vi.waitFor(() => expect(screen.getByText("Failed to sign in")).toBeDefined());
});

test("does not call onSuccess when sign in fails", async () => {
  mockSignIn.mockResolvedValue({ success: false, error: "Invalid credentials" });
  const onSuccess = vi.fn();
  render(<SignInForm onSuccess={onSuccess} />);

  fireEvent.submit(screen.getByRole("button").closest("form")!);

  await vi.waitFor(() => expect(mockSignIn).toHaveBeenCalled());
  expect(onSuccess).not.toHaveBeenCalled();
});
