import { describe, expect, it, beforeAll, afterAll } from "vitest";
import { appRouter } from "./routers";
import type { TrpcContext } from "./_core/context";

// Mock user context
function createPublicContext(): TrpcContext {
  return {
    user: null,
    req: {
      protocol: "https",
      headers: {},
    } as TrpcContext["req"],
    res: {} as TrpcContext["res"],
  };
}

function createAuthContext(): TrpcContext {
  return {
    user: {
      id: 1,
      openId: "test-user",
      email: "test@example.com",
      name: "Test User",
      loginMethod: "test",
      role: "user",
      createdAt: new Date(),
      updatedAt: new Date(),
      lastSignedIn: new Date(),
    },
    req: {
      protocol: "https",
      headers: {},
    } as TrpcContext["req"],
    res: {} as TrpcContext["res"],
  };
}

describe("Products Router", () => {
  it("should list all products", async () => {
    const ctx = createPublicContext();
    const caller = appRouter.createCaller(ctx);
    
    const result = await caller.products.list();
    expect(Array.isArray(result)).toBe(true);
  });

  it("should get featured products", async () => {
    const ctx = createPublicContext();
    const caller = appRouter.createCaller(ctx);
    
    const result = await caller.products.featured();
    expect(Array.isArray(result)).toBe(true);
  });
});

describe("Collections Router", () => {
  it("should list all collections", async () => {
    const ctx = createPublicContext();
    const caller = appRouter.createCaller(ctx);
    
    const result = await caller.collections.list();
    expect(Array.isArray(result)).toBe(true);
  });
});

describe("Cart Router", () => {
  it("should require authentication to view cart", async () => {
    const ctx = createPublicContext();
    const caller = appRouter.createCaller(ctx);
    
    try {
      await caller.cart.list();
      expect.fail("Should have thrown an error");
    } catch (error: any) {
      expect(error.code).toBe("UNAUTHORIZED");
    }
  });

  it("should get user cart items when authenticated", async () => {
    const ctx = createAuthContext();
    const caller = appRouter.createCaller(ctx);
    
    const result = await caller.cart.list();
    expect(Array.isArray(result)).toBe(true);
  });
});

describe("Orders Router", () => {
  it("should require authentication to view orders", async () => {
    const ctx = createPublicContext();
    const caller = appRouter.createCaller(ctx);
    
    try {
      await caller.orders.list();
      expect.fail("Should have thrown an error");
    } catch (error: any) {
      expect(error.code).toBe("UNAUTHORIZED");
    }
  });

  it("should get user orders when authenticated", async () => {
    const ctx = createAuthContext();
    const caller = appRouter.createCaller(ctx);
    
    const result = await caller.orders.list();
    expect(Array.isArray(result)).toBe(true);
  });
});
