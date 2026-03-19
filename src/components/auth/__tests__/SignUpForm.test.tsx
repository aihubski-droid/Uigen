import { test, expect, vi, afterEach } from "vitest";
import { render, screen, fireEvent, cleanup } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { SignUpForm } from "../SignUpForm";

const mockSignUp = vi.fn();
vi.mock("@/hooks/use-auth", () => ({
  useAuth: () => ({
    signIn: vi.fn(),
    signUp: mockSignUp,
    isLoading: false,
  }),
}));

afterEach(() => {
  cleanup();
  mockSignUp.mockReset();
});

test("renders email, password, and confirm password fields", () => {
  render(<SignUpForm />);
  expect(screen.getByLabelText("Email")).toBeDefined();
  expect(screen.getByLabelText("Password")).toBeDefined();
  expect(screen.getByLabelText("Confirm Password")).toBeDefined();
});

test("renders the Sign Up button", () => {
  render(<SignUpForm />);
  expect(screen.getByRole("button", { name: /sign up/i })).toBeDefined();
});

test("shows error when passwords do not match", async () => {
  render(<SignUpForm />);

  await userEvent.type(screen.getByLabelText("Password"), "password123");
  await userEvent.type(screen.getByLabelText("Confirm Password"), "different123");
  fireEvent.submit(screen.getByRole("button").closest("form")!);

  expect(screen.getByText("Passwords do not match")).toBeDefined();
  expect(mockSignUp).not.toHaveBeenCalled();
});

test("calls signUp with email and password when passwords match", async () => {
  mockSignUp.mockResolvedValue({ success: true });
  render(<SignUpForm />);

  await userEvent.type(screen.getByLabelText("Email"), "user@example.com");
  await userEvent.type(screen.getByLabelText("Password"), "password123");
  await userEvent.type(screen.getByLabelText("Confirm Password"), "password123");
  fireEvent.submit(screen.getByRole("button").closest("form")!);

  expect(mockSignUp).toHaveBeenCalledWith("user@example.com", "password123");
});

test("calls onSuccess when sign up succeeds", async () => {
  mockSignUp.mockResolvedValue({ success: true });
  const onSuccess = vi.fn();
  render(<SignUpForm onSuccess={onSuccess} />);

  await userEvent.type(screen.getByLabelText("Email"), "user@example.com");
  await userEvent.type(screen.getByLabelText("Password"), "password123");
  await userEvent.type(screen.getByLabelText("Confirm Password"), "password123");
  fireEvent.submit(screen.getByRole("button").closest("form")!);

  await vi.waitFor(() => expect(onSuccess).toHaveBeenCalledOnce());
});

test("shows error message when sign up fails", async () => {
  mockSignUp.mockResolvedValue({ success: false, error: "Email already in use" });
  render(<SignUpForm />);

  await userEvent.type(screen.getByLabelText("Password"), "password123");
  await userEvent.type(screen.getByLabelText("Confirm Password"), "password123");
  fireEvent.submit(screen.getByRole("button").closest("form")!);

  await vi.waitFor(() => expect(screen.getByText("Email already in use")).toBeDefined());
});

test("shows fallback error when sign up fails without error message", async () => {
  mockSignUp.mockResolvedValue({ success: false });
  render(<SignUpForm />);

  await userEvent.type(screen.getByLabelText("Password"), "password123");
  await userEvent.type(screen.getByLabelText("Confirm Password"), "password123");
  fireEvent.submit(screen.getByRole("button").closest("form")!);

  await vi.waitFor(() => expect(screen.getByText("Failed to sign up")).toBeDefined());
});

test("does not call onSuccess when sign up fails", async () => {
  mockSignUp.mockResolvedValue({ success: false, error: "Error" });
  const onSuccess = vi.fn();
  render(<SignUpForm onSuccess={onSuccess} />);

  await userEvent.type(screen.getByLabelText("Password"), "password123");
  await userEvent.type(screen.getByLabelText("Confirm Password"), "password123");
  fireEvent.submit(screen.getByRole("button").closest("form")!);

  await vi.waitFor(() => expect(mockSignUp).toHaveBeenCalled());
  expect(onSuccess).not.toHaveBeenCalled();
});
