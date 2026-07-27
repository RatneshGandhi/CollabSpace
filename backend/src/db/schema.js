import { pgTable,serial,text,timestamp,varchar } from "drizzle-orm/pg-core";

export const users=pgTable('users',{
    id:serial('id').primaryKey(),
    email:varchar({length:225}).unique().notNull(),
    passwordHash:text('password_hash').notNull(),
    name:varchar({length:225}).notNull(),
    createdAt:timestamp('created_at').defaultNow().notNull(),
    updatedAt:timestamp('updated_at').defaultNow().notNull()

})