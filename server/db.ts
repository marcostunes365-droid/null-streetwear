import { eq, desc } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import { InsertUser, users, products, collections, cartItems, orders, paymentConfig } from "../drizzle/schema";
import { ENV } from './_core/env';

let _db: ReturnType<typeof drizzle> | null = null;

// Lazily create the drizzle instance so local tooling can run without a DB.
export async function getDb() {
  if (!_db && process.env.DATABASE_URL) {
    try {
      _db = drizzle(process.env.DATABASE_URL);
    } catch (error) {
      console.warn("[Database] Failed to connect:", error);
      _db = null;
    }
  }
  return _db;
}

export async function upsertUser(user: InsertUser): Promise<void> {
  if (!user.openId) {
    throw new Error("User openId is required for upsert");
  }

  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot upsert user: database not available");
    return;
  }

  try {
    const values: InsertUser = {
      openId: user.openId,
    };
    const updateSet: Record<string, unknown> = {};

    const textFields = ["name", "email", "loginMethod"] as const;
    type TextField = (typeof textFields)[number];

    const assignNullable = (field: TextField) => {
      const value = user[field];
      if (value === undefined) return;
      const normalized = value ?? null;
      values[field] = normalized;
      updateSet[field] = normalized;
    };

    textFields.forEach(assignNullable);

    if (user.lastSignedIn !== undefined) {
      values.lastSignedIn = user.lastSignedIn;
      updateSet.lastSignedIn = user.lastSignedIn;
    }
    if (user.role !== undefined) {
      values.role = user.role;
      updateSet.role = user.role;
    } else if (user.openId === ENV.ownerOpenId) {
      values.role = 'admin';
      updateSet.role = 'admin';
    }

    if (!values.lastSignedIn) {
      values.lastSignedIn = new Date();
    }

    if (Object.keys(updateSet).length === 0) {
      updateSet.lastSignedIn = new Date();
    }

    await db.insert(users).values(values).onDuplicateKeyUpdate({
      set: updateSet,
    });
  } catch (error) {
    console.error("[Database] Failed to upsert user:", error);
    throw error;
  }
}

export async function getUserByOpenId(openId: string) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get user: database not available");
    return undefined;
  }

  const result = await db.select().from(users).where(eq(users.openId, openId)).limit(1);

  return result.length > 0 ? result[0] : undefined;
}

// TODO: add feature queries here as your schema grows.

// Products queries
export async function getAllProducts() {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(products).orderBy(desc(products.createdAt));
}

export async function getFeaturedProducts(limit = 6) {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(products).where(eq(products.featured, 1)).limit(limit);
}

export async function getProductBySlug(slug: string) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(products).where(eq(products.slug, slug)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function getProductsByCollection(collectionId: number) {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(products).where(eq(products.collectionId, collectionId));
}

// Collections queries
export async function getAllCollections() {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(collections).orderBy(desc(collections.createdAt));
}

export async function getCollectionBySlug(slug: string) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(collections).where(eq(collections.slug, slug)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

// Cart queries
export async function getUserCartItems(userId: number) {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(cartItems).where(eq(cartItems.userId, userId));
}

export async function addToCart(userId: number, productId: number, quantity: number) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.insert(cartItems).values({ userId, productId, quantity });
  return result;
}

export async function removeFromCart(cartItemId: number) {
  const db = await getDb();
  if (!db) return undefined;
  return db.delete(cartItems).where(eq(cartItems.id, cartItemId));
}

// Orders queries
export async function getUserOrders(userId: number) {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(orders).where(eq(orders.userId, userId)).orderBy(desc(orders.createdAt));
}

export async function createOrder(userId: number, total: number, items: string) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.insert(orders).values({ userId, total, items });
  return result;
}

// Admin Product mutations
export async function createProduct(name: string, description: string, price: number, stock: number, collectionId?: number, imageUrl?: string) {
  const db = await getDb();
  if (!db) return undefined;
  const slug = name.toLowerCase().replace(/\s+/g, '-');
  const result = await db.insert(products).values({ name, slug, description, price, stock, collectionId, imageUrl, featured: 0 });
  return result;
}

export async function updateProduct(id: number, updates: { name?: string; description?: string; price?: number; stock?: number; collectionId?: number; imageUrl?: string }) {
  const db = await getDb();
  if (!db) return undefined;
  const updateSet: any = { ...updates };
  if (updates.name) {
    updateSet.slug = updates.name.toLowerCase().replace(/\s+/g, '-');
  }
  return db.update(products).set(updateSet).where(eq(products.id, id));
}

export async function deleteProduct(id: number) {
  const db = await getDb();
  if (!db) return undefined;
  return db.delete(products).where(eq(products.id, id));
}

// Admin Collection mutations
export async function createCollection(name: string, description: string, imageUrl?: string) {
  const db = await getDb();
  if (!db) return undefined;
  const slug = name.toLowerCase().replace(/\s+/g, '-');
  const result = await db.insert(collections).values({ name, slug, description, imageUrl });
  return result;
}

export async function updateCollection(id: number, updates: { name?: string; description?: string; imageUrl?: string }) {
  const db = await getDb();
  if (!db) return undefined;
  const updateSet: any = { ...updates };
  if (updates.name) {
    updateSet.slug = updates.name.toLowerCase().replace(/\s+/g, '-');
  }
  return db.update(collections).set(updateSet).where(eq(collections.id, id));
}

export async function deleteCollection(id: number) {
  const db = await getDb();
  if (!db) return undefined;
  return db.delete(collections).where(eq(collections.id, id));
}


// Payment Configuration queries
export async function getAllPaymentConfigs() {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(paymentConfig);
}

export async function getPaymentConfigByProvider(provider: string) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(paymentConfig).where(eq(paymentConfig.provider, provider as any)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function updatePaymentConfig(provider: string, updates: { enabled?: number; apiKey?: string; apiSecret?: string; webhookSecret?: string }) {
  const db = await getDb();
  if (!db) return undefined;
  return db.update(paymentConfig).set(updates).where(eq(paymentConfig.provider, provider as any));
}

export async function getEnabledPaymentMethods() {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(paymentConfig).where(eq(paymentConfig.enabled, 1));
}
