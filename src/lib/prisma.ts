import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import { Pool } from "pg";
import { cache } from "react";

// Workers forbid reusing I/O objects across requests, so build the client per request
// (memoised within a render via React cache). Works with Neon, Supabase or any Postgres.
const getClient = cache(() => {
  const pool = new Pool({ connectionString: process.env.DATABASE_URL, max: 1 });
  return new PrismaClient({ adapter: new PrismaPg(pool), log: ["error"] });
});

export const prisma = new Proxy({} as PrismaClient, {
  get(_t, prop) {
    const client = getClient();
    const value = (client as any)[prop];
    return typeof value === "function" ? value.bind(client) : value;
  },
});

export const dbConfigured = Boolean(process.env.DATABASE_URL);
