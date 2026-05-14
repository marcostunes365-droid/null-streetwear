import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, protectedProcedure, router } from "./_core/trpc";
import { z } from "zod";
import * as db from "./db";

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
});

export type AppRouter = typeof appRouter;
