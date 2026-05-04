import { pgTable, uuid, varchar, text ,timestamp} from 'drizzle-orm/pg-core';

export const usersTable = pgTable('users', {
  id: uuid('id').primaryKey().defaultRandom(),

  name: varchar('name', { length: 255 }).notNull(),

  email: varchar('email', { length: 255 })
    .notNull()
    .unique(),

  password: text('password').notNull(),

  salt: text('salt').notNull(),
});

export const userSessions = pgTable('user_sessions',{
id: uuid() .primaryKey().defaultRandom(),
userId: uuid( )
.references (() => usersTable.id)
.notNull(),
createdAt: timestamp() .defaultNow().notNull()
});