import { test, expect, describe, beforeEach } from "vitest";
import {
  setHasAnonWork,
  getHasAnonWork,
  getAnonWorkData,
  clearAnonWork,
} from "@/lib/anon-work-tracker";

beforeEach(() => {
  sessionStorage.clear();
});

describe("setHasAnonWork", () => {
  test("stores data when messages are present", () => {
    const messages = [{ role: "user", content: "hello" }];
    setHasAnonWork(messages, {});
    expect(getHasAnonWork()).toBe(true);
  });

  test("stores data when fileSystemData has more than root entry", () => {
    setHasAnonWork([], { "/": {}, "/App.jsx": { content: "" } });
    expect(getHasAnonWork()).toBe(true);
  });

  test("does not store data when messages is empty and fileSystemData has only root", () => {
    setHasAnonWork([], { "/": {} });
    expect(getHasAnonWork()).toBe(false);
  });

  test("does not store data when both messages and fileSystemData are empty", () => {
    setHasAnonWork([], {});
    expect(getHasAnonWork()).toBe(false);
  });

  test("stores the messages and fileSystemData", () => {
    const messages = [{ role: "user", content: "hello" }];
    const fileSystemData = { "/": {}, "/App.jsx": { content: "export default function App() {}" } };
    setHasAnonWork(messages, fileSystemData);
    const data = getAnonWorkData();
    expect(data?.messages).toEqual(messages);
    expect(data?.fileSystemData).toEqual(fileSystemData);
  });
});

describe("getHasAnonWork", () => {
  test("returns false when nothing is stored", () => {
    expect(getHasAnonWork()).toBe(false);
  });

  test("returns true after work is stored", () => {
    setHasAnonWork([{ role: "user" }], {});
    expect(getHasAnonWork()).toBe(true);
  });
});

describe("getAnonWorkData", () => {
  test("returns null when nothing is stored", () => {
    expect(getAnonWorkData()).toBeNull();
  });

  test("returns null when sessionStorage has invalid JSON", () => {
    sessionStorage.setItem("uigen_anon_data", "not-valid-json");
    expect(getAnonWorkData()).toBeNull();
  });

  test("returns parsed data when stored correctly", () => {
    const messages = [{ role: "user", content: "test" }];
    setHasAnonWork(messages, {});
    const data = getAnonWorkData();
    expect(data).not.toBeNull();
    expect(data?.messages).toEqual(messages);
  });
});

describe("clearAnonWork", () => {
  test("clears stored work", () => {
    setHasAnonWork([{ role: "user" }], {});
    clearAnonWork();
    expect(getHasAnonWork()).toBe(false);
    expect(getAnonWorkData()).toBeNull();
  });

  test("does not throw when nothing is stored", () => {
    expect(() => clearAnonWork()).not.toThrow();
  });
});
