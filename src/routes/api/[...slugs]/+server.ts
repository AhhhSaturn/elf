import { and, asc, eq, ne } from "drizzle-orm";
import { Elysia, t } from "elysia";
import { db } from "$lib/server/db";
import { gifts, sessions, users } from "$lib/server/db/schema";

const app = new Elysia({ prefix: "/api" })
  .get("/user/:userId", async ({ params: { userId } }) => {
    const user = await db
      .select({
        name: users.name,
        image: users.image,
      })
      .from(users)
      .where(eq(users.id, userId));
    return user[0];
  })
  .post(
    "/gift",
    async ({ body: { sessionToken, gift, description } }) => {
      const user = await db
        .select({ user: sessions.userId })
        .from(sessions)
        .where(eq(sessions.sessionToken, sessionToken));

      await db
        .insert(gifts)
        .values({
          for: user[0].user,
          gift,
          description,
        })
        .onConflictDoNothing()
        .execute();
    },
    {
      body: t.Object({
        sessionToken: t.String(),
        gift: t.String(),
        description: t.Optional(t.String()),
      }),
    },
  )
  .delete(
    "/gift",
    async ({ body: { sessionToken, gift } }) => {
      const user = await db
        .select({ user: sessions.userId })
        .from(sessions)
        .where(eq(sessions.sessionToken, sessionToken));

      await db
        .delete(gifts)
        .where(and(eq(gifts.for, user[0].user), eq(gifts.id, gift)));
    },
    {
      body: t.Object({
        sessionToken: t.String(),
        gift: t.Number(),
      }),
    },
  )
  .get("/gifts/:userId", async ({ params: { userId } }) => {
    const res = await db
      .select({
        name: gifts.gift,
        description: gifts.description,
        for: gifts.for,
        id: gifts.id,
        receivedBy: gifts.receivedBy,
      })
      .from(gifts)
      .where(eq(gifts.for, userId))
      .orderBy(asc(gifts.id));

    return res;
  })
  .get("wishlist/:userId", async ({ params: { userId } }) => {
    const res = await db
      .select({
        name: users.name,
        image: users.image,
        id: users.id,
      })
      .from(users)
      .where(ne(users.id, userId))
      .orderBy(asc(users.name));
    return res;
  })
  .post(
    "wishlist/dibs",
    async ({ body: { giftId, sessionToken, userId } }) => {
      const giftingUser = await db
        .select({ user: sessions.userId })
        .from(sessions)
        .where(eq(sessions.sessionToken, sessionToken));

      await db
        .update(gifts)
        .set({
          received: true,
          receivedBy: giftingUser[0].user,
        })
        .where(and(eq(gifts.for, userId), eq(gifts.id, giftId)))
        .execute();
    },
    {
      body: t.Object({
        userId: t.String(),
        giftId: t.Number(),
        sessionToken: t.String(),
      }),
    },
  )
  .delete(
    "wishlist/dibs",
    async ({ body: { giftId, sessionToken, userId } }) => {
      const giftingUser = await db
        .select({ user: sessions.userId })
        .from(sessions)
        .where(eq(sessions.sessionToken, sessionToken));

      await db
        .update(gifts)
        .set({
          received: false,
          receivedBy: null,
        })
        .where(and(eq(gifts.for, userId), eq(gifts.id, giftId)))
        .execute();
    },
    {
      body: t.Object({
        userId: t.String(),
        giftId: t.Number(),
        sessionToken: t.String(),
      }),
    },
  );

type RequestHandler = (v: { request: Request }) => Response | Promise<Response>;
export const fallback: RequestHandler = ({ request }) => app.handle(request);
export type API = typeof app;
