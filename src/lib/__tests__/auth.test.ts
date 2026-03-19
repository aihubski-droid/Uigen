import { test, expect, vi, beforeEach } from "vitest";

vi.mock("server-only", () => ({}));

const mockGet = vi.fn();
vi.mock("next/headers", () => ({
  cookies: () => Promise.resolve({ get: mockGet }),
}));

const mockJwtVerify = vi.fn();
vi.mock("jose", () => ({
  jwtVerify: (...args: unknown[]) => mockJwtVerify(...args),
}));

beforeEach(() => {
  mockGet.mockReset();
  mockJwtVerify.mockReset();
});

const { getSession } = await import("@/lib/auth");

test("getSession returns null when no cookie is present", async () => {
  mockGet.mockReturnValue(undefined);

  const result = await getSession();

  expect(result).toBeNull();
});

test("getSession returns session payload for a valid token", async () => {
  const payload = { userId: "user-123", email: "test@example.com", expiresAt: new Date() };
  mockGet.mockReturnValue({ value: "valid.token.here" });
  mockJwtVerify.mockResolvedValue({ payload });

  const result = await getSession();

  expect(result).not.toBeNull();
  expect(result?.userId).toBe("user-123");
  expect(result?.email).toBe("test@example.com");
});

test("getSession passes the token and secret to jwtVerify", async () => {
  mockGet.mockReturnValue({ value: "some.token" });
  mockJwtVerify.mockResolvedValue({ payload: { userId: "u1", email: "a@b.com" } });

  await getSession();

  expect(mockJwtVerify).toHaveBeenCalledWith("some.token", expect.anything());
});

test("getSession returns null when jwtVerify throws", async () => {
  mockGet.mockReturnValue({ value: "bad.token" });
  mockJwtVerify.mockRejectedValue(new Error("invalid signature"));

  const result = await getSession();

  expect(result).toBeNull();
});

test("getSession returns null for an expired token", async () => {
  mockGet.mockReturnValue({ value: "expired.token" });
  mockJwtVerify.mockRejectedValue(new Error("token expired"));

  const result = await getSession();

  expect(result).toBeNull();
});

test("getSession returns null for a token signed with wrong secret", async () => {
  mockGet.mockReturnValue({ value: "wrong.secret.token" });
  mockJwtVerify.mockRejectedValue(new Error("signature verification failed"));

  const result = await getSession();

  expect(result).toBeNull();
});
