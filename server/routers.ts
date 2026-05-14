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
      uploadImage: protectedProcedure.input(z.object({ fileName: z.string(), fileData: z.string() })).mutation(async ({ ctx, input }) => {
        if (ctx.user?.role !== 'admin') throw new TRPCError({ code: 'FORBIDDEN' });
        try {
          const buffer = Buffer.from(input.fileData, 'base64');
          const { url } = await storagePut(`products/${input.fileName}`, buffer, 'image/jpeg');
          return { success: true, url };
        } catch (error) {
          throw new TRPCError({ code: 'INTERNAL_SERVER_ERROR', message: 'Erro ao fazer upload de imagem' });
        }
      }),
    }),
    collections: router({
      create: protectedProcedure.input(z.object({ name: z.string(), description: z.string(), imageUrl: z.string().optional() })).mutation(async ({ ctx, input }) => {
        if (ctx.user?.role !== 'admin') throw new TRPCError({ code: 'FORBIDDEN' });
        const result = await db.createCollection(input.name, input.description, input.imageUrl);
        return { success: true, result };
      }),
      update: protectedProcedure.input(z.object({ id: z.number(), name: z.string().optional(), description: z.string().optional(), imageUrl: z.string().optional() })).mutation(async ({ ctx, input }) => {
        if (ctx.user?.role !== 'admin') throw new TRPCError({ code: 'FORBIDDEN' });
        const { id, ...updates } = input;
        const result = await db.updateCollection(id, updates);
        return { success: true, result };
      }),
      delete: protectedProcedure.input(z.object({ id: z.number() })).mutation(async ({ ctx, input }) => {
        if (ctx.user?.role !== 'admin') throw new TRPCError({ code: 'FORBIDDEN' });
        const result = await db.deleteCollection(input.id);
        return { success: true, result };
      }),
      uploadImage: protectedProcedure.input(z.object({ fileName: z.string(), fileData: z.string() })).mutation(async ({ ctx, input }) => {
        if (ctx.user?.role !== 'admin') throw new TRPCError({ code: 'FORBIDDEN' });
        try {
          const buffer = Buffer.from(input.fileData, 'base64');
          const { url } = await storagePut(`collections/${input.fileName}`, buffer, 'image/jpeg');
          return { success: true, url };
        } catch (error) {
          throw new TRPCError({ code: 'INTERNAL_SERVER_ERROR', message: 'Erro ao fazer upload de imagem' });
        }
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
});

export type AppRouter = typeof appRouter;
