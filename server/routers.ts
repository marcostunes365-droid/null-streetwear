import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, protectedProcedure, router } from "./_core/trpc";
import { z } from "zod";
import * as db from "./db";
import { TRPCError } from "@trpc/server";
import { storagePut } from "./storage";

export const appRouter = router({
  system: systemRouter,
  auth: router({
    me: publicProcedure.query(opts => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return {
        success: true,
      } as const;
    }),
  }),

  products: router({
    list: publicProcedure.query(() => db.getAllProducts()),
    featured: publicProcedure.query(() => db.getFeaturedProducts()),
    bySlug: publicProcedure.input(z.object({ slug: z.string() })).query(({ input }) => db.getProductBySlug(input.slug)),
    byCollection: publicProcedure.input(z.object({ collectionId: z.number() })).query(({ input }) => db.getProductsByCollection(input.collectionId)),
  }),

  collections: router({
    list: publicProcedure.query(() => db.getAllCollections()),
    bySlug: publicProcedure.input(z.object({ slug: z.string() })).query(({ input }) => db.getCollectionBySlug(input.slug)),
  }),

  cart: router({
    list: protectedProcedure.query(({ ctx }) => db.getUserCartItems(ctx.user.id)),
    add: protectedProcedure.input(z.object({ productId: z.number(), quantity: z.number().default(1) })).mutation(({ ctx, input }) => db.addToCart(ctx.user.id, input.productId, input.quantity)),
    remove: protectedProcedure.input(z.object({ cartItemId: z.number() })).mutation(({ input }) => db.removeFromCart(input.cartItemId)),
  }),

  orders: router({
    list: protectedProcedure.query(({ ctx }) => db.getUserOrders(ctx.user.id)),
    create: protectedProcedure.input(z.object({ total: z.number(), items: z.string() })).mutation(({ ctx, input }) => db.createOrder(ctx.user.id, input.total, input.items)),
  }),

  admin: router({
    products: router({
      create: protectedProcedure.input(z.object({ name: z.string(), description: z.string(), price: z.number(), stock: z.number(), collectionId: z.number().optional(), imageUrl: z.string().optional() })).mutation(async ({ ctx, input }) => {
        if (ctx.user?.role !== 'admin') throw new TRPCError({ code: 'FORBIDDEN' });
        const result = await db.createProduct(input.name, input.description, input.price, input.stock, input.collectionId, input.imageUrl);
        return { success: true, result };
      }),
      update: protectedProcedure.input(z.object({ id: z.number(), name: z.string().optional(), description: z.string().optional(), price: z.number().optional(), stock: z.number().optional(), collectionId: z.number().optional(), imageUrl: z.string().optional() })).mutation(async ({ ctx, input }) => {
        if (ctx.user?.role !== 'admin') throw new TRPCError({ code: 'FORBIDDEN' });
        const { id, ...updates } = input;
        const result = await db.updateProduct(id, updates);
        return { success: true, result };
      }),
      delete: protectedProcedure.input(z.object({ id: z.number() })).mutation(async ({ ctx, input }) => {
        if (ctx.user?.role !== 'admin') throw new TRPCError({ code: 'FORBIDDEN' });
        const result = await db.deleteProduct(input.id);
        return { success: true, result };
      }),
    }),
    collections: router({
      create: protectedProcedure.input(z.object({ name: z.string(), description: z.string().optional(), imageUrl: z.string().optional() })).mutation(async ({ ctx, input }) => {
        if (ctx.user?.role !== 'admin') throw new TRPCError({ code: 'FORBIDDEN' });
        const result = await db.createCollection(input.name, input.description || '', input.imageUrl);
        return { success: true, result };
      }),
      update: protectedProcedure.input(z.object({ id: z.number(), name: z.string().optional(), description: z.string().optional(), imageUrl: z.string().optional() })).mutation(async ({ ctx, input }) => {
        if (ctx.user?.role !== 'admin') throw new TRPCError({ code: 'FORBIDDEN' });
        const { id, ...updates } = input;
        const result = await db.updateCollection(id, updates as any);
        return { success: true, result };
      }),
      delete: protectedProcedure.input(z.object({ id: z.number() })).mutation(async ({ ctx, input }) => {
        if (ctx.user?.role !== 'admin') throw new TRPCError({ code: 'FORBIDDEN' });
        const result = await db.deleteCollection(input.id);
        return { success: true, result };
      }),
    }),
  }),

  payment: router({
    config: router({
      list: publicProcedure.query(() => db.getAllPaymentConfigs()),
      enabled: publicProcedure.query(() => db.getEnabledPaymentMethods()),
      update: protectedProcedure.input(z.object({ provider: z.string(), enabled: z.number().optional(), apiKey: z.string().optional(), apiSecret: z.string().optional(), webhookSecret: z.string().optional() })).mutation(async ({ ctx, input }) => {
        if (ctx.user?.role !== 'admin') throw new TRPCError({ code: 'FORBIDDEN' });
        const { provider, ...updates } = input;
        const result = await db.updatePaymentConfig(provider, updates);
        return { success: true, result };
      }),
    }),
  }),

  cms: router({
    content: router({
      get: publicProcedure.input(z.object({ key: z.string() })).query(({ input }) => db.getSiteContent(input.key)),
      all: publicProcedure.query(() => db.getAllSiteContent()),
      update: protectedProcedure.input(z.object({ key: z.string(), value: z.string(), type: z.enum(['text', 'image', 'json']).optional() })).mutation(async ({ ctx, input }) => {
        if (ctx.user?.role !== 'admin') throw new TRPCError({ code: 'FORBIDDEN' });
        await db.upsertSiteContent(input.key, input.value, (input.type || 'text') as 'text' | 'image' | 'json');
        return { success: true };
      }),
    }),
    about: router({
      get: publicProcedure.query(() => db.getAboutPage()),
      update: protectedProcedure.input(z.object({ title: z.string(), subtitle: z.string().optional(), content: z.string().optional(), imageUrl: z.string().optional() })).mutation(async ({ ctx, input }) => {
        if (ctx.user?.role !== 'admin') throw new TRPCError({ code: 'FORBIDDEN' });
        await db.upsertAboutPage(input);
        return { success: true };
      }),
    }),
    featured: router({
      list: publicProcedure.query(() => db.getFeaturedProductsConfig()),
      add: protectedProcedure.input(z.object({ productId: z.number(), order: z.number().optional() })).mutation(async ({ ctx, input }) => {
        if (ctx.user?.role !== 'admin') throw new TRPCError({ code: 'FORBIDDEN' });
        await db.addFeaturedProduct(input.productId, input.order || 0);
        return { success: true };
      }),
      remove: protectedProcedure.input(z.object({ productId: z.number() })).mutation(async ({ ctx, input }) => {
        if (ctx.user?.role !== 'admin') throw new TRPCError({ code: 'FORBIDDEN' });
        await db.removeFeaturedProduct(input.productId);
        return { success: true };
      }),
      updateOrder: protectedProcedure.input(z.object({ productId: z.number(), order: z.number() })).mutation(async ({ ctx, input }) => {
        if (ctx.user?.role !== 'admin') throw new TRPCError({ code: 'FORBIDDEN' });
        await db.updateFeaturedProductOrder(input.productId, input.order);
        return { success: true };
      }),
    }),
    sizes: router({
      list: publicProcedure.input(z.object({ productId: z.number() })).query(({ input }) => db.getProductSizes(input.productId)),
      add: protectedProcedure.input(z.object({ productId: z.number(), size: z.string() })).mutation(async ({ ctx, input }) => {
        if (ctx.user?.role !== 'admin') throw new TRPCError({ code: 'FORBIDDEN' });
        await db.addProductSize(input.productId, input.size);
        return { success: true };
      }),
      delete: protectedProcedure.input(z.object({ sizeId: z.number() })).mutation(async ({ ctx, input }) => {
        if (ctx.user?.role !== 'admin') throw new TRPCError({ code: 'FORBIDDEN' });
        await db.deleteProductSize(input.sizeId);
        return { success: true };
      }),
    }),
    colors: router({
      list: publicProcedure.input(z.object({ productId: z.number() })).query(({ input }) => db.getProductColors(input.productId)),
      add: protectedProcedure.input(z.object({ productId: z.number(), color: z.string(), colorHex: z.string().optional() })).mutation(async ({ ctx, input }) => {
        if (ctx.user?.role !== 'admin') throw new TRPCError({ code: 'FORBIDDEN' });
        await db.addProductColor(input.productId, input.color, input.colorHex);
        return { success: true };
      }),
      delete: protectedProcedure.input(z.object({ colorId: z.number() })).mutation(async ({ ctx, input }) => {
        if (ctx.user?.role !== 'admin') throw new TRPCError({ code: 'FORBIDDEN' });
        await db.deleteProductColor(input.colorId);
        return { success: true };
      }),
    }),
    variations: router({
      list: publicProcedure.input(z.object({ productId: z.number() })).query(({ input }) => db.getProductVariations(input.productId)),
      add: protectedProcedure.input(z.object({ productId: z.number(), sizeId: z.number(), colorId: z.number(), stock: z.number() })).mutation(async ({ ctx, input }) => {
        if (ctx.user?.role !== 'admin') throw new TRPCError({ code: 'FORBIDDEN' });
        await db.addProductVariation(input.productId, input.sizeId, input.colorId, input.stock);
        return { success: true };
      }),
      updateStock: protectedProcedure.input(z.object({ variationId: z.number(), stock: z.number() })).mutation(async ({ ctx, input }) => {
        if (ctx.user?.role !== 'admin') throw new TRPCError({ code: 'FORBIDDEN' });
        await db.updateProductVariationStock(input.variationId, input.stock);
        return { success: true };
      }),
      delete: protectedProcedure.input(z.object({ variationId: z.number() })).mutation(async ({ ctx, input }) => {
        if (ctx.user?.role !== 'admin') throw new TRPCError({ code: 'FORBIDDEN' });
        await db.deleteProductVariation(input.variationId);
        return { success: true };
      }),
    }),
  }),
});

export type AppRouter = typeof appRouter;
