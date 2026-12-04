import { describe, expect, test } from "bun:test";
import { nativeAuthRoute } from "./nativeAuth";
describe("native authentication links", () => {
  test("recovery opens the password page", () => {
    expect(nativeAuthRoute("metalpredict://auth/reset-password#access_token=test")).toBe("/reset-password");
  });
  test("callback opens the public auth page", () => {
    expect(nativeAuthRoute("metalpredict://auth/callback?code=test")).toBe("/auth/callback");
  });
  test("rejects external origins and unexpected paths", () => {
    expect(nativeAuthRoute("https://attacker.example/callback")).toBeNull();
    expect(nativeAuthRoute("metalpredict://other/callback")).toBeNull();
    expect(nativeAuthRoute("metalpredict://auth/admin")).toBeNull();
  });
});
