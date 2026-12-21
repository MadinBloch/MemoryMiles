import {
  bigint, date, index, integer, pgEnum, pgTable, primaryKey,
  text, timestamp, uniqueIndex, uuid, varchar,
} from "drizzle-orm/pg-core";

export const mediaTypeEnum = pgEnum("media_type", ["image", "video"]);
export const mediaStatusEnum = pgEnum("media_status", ["pending", "ready", "failed"]);

export const sections = pgTable("sections", {
  id: uuid("id").defaultRandom().primaryKey(),
  title: varchar("title", { length: 120 }).notNull(),
  slug: varchar("slug", { length: 140 }).notNull().unique(),
  description: text("description"),
  coverMediaId: uuid("cover_media_id"),
  sortOrder: integer("sort_order").notNull().default(0),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
}, (table) => [index("sections_sort_order_idx").on(table.sortOrder)]);

export const albums = pgTable("albums", {
  id: uuid("id").defaultRandom().primaryKey(),
  sectionId: uuid("section_id").notNull().references(() => sections.id, { onDelete: "cascade" }),
  title: varchar("title", { length: 160 }).notNull(),
  slug: varchar("slug", { length: 180 }).notNull(),
  description: text("description"),
  location: varchar("location", { length: 180 }),
  startDate: date("start_date"),
  endDate: date("end_date"),
  coverMediaId: uuid("cover_media_id"),
  sortOrder: integer("sort_order").notNull().default(0),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
}, (table) => [
  uniqueIndex("albums_section_slug_unique").on(table.sectionId, table.slug),
  index("albums_section_sort_order_idx").on(table.sectionId, table.sortOrder),
  index("albums_start_date_idx").on(table.startDate),
]);

export const media = pgTable("media", {
  id: uuid("id").defaultRandom().primaryKey(),
  albumId: uuid("album_id").notNull().references(() => albums.id, { onDelete: "cascade" }),
  objectKey: text("object_key").notNull().unique(),
  originalFileName: varchar("original_file_name", { length: 255 }).notNull(),
  mimeType: varchar("mime_type", { length: 150 }).notNull(),
  mediaType: mediaTypeEnum("media_type").notNull(),
  status: mediaStatusEnum("status").notNull().default("pending"),
  sizeBytes: bigint("size_bytes", { mode: "number" }).notNull(),
  width: integer("width"),
  height: integer("height"),
  caption: text("caption"),
  takenAt: timestamp("taken_at", { withTimezone: true }),
  sortOrder: integer("sort_order").notNull().default(0),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
}, (table) => [
  index("media_album_sort_order_idx").on(table.albumId, table.sortOrder),
  index("media_album_status_idx").on(table.albumId, table.status),
  index("media_taken_at_idx").on(table.takenAt),
]);

export const tags = pgTable("tags", {
  id: uuid("id").defaultRandom().primaryKey(),
  name: varchar("name", { length: 60 }).notNull().unique(),
  slug: varchar("slug", { length: 80 }).notNull().unique(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const albumTags = pgTable("album_tags", {
  albumId: uuid("album_id").notNull().references(() => albums.id, { onDelete: "cascade" }),
  tagId: uuid("tag_id").notNull().references(() => tags.id, { onDelete: "cascade" }),
}, (table) => [
  primaryKey({ columns: [table.albumId, table.tagId] }),
  index("album_tags_tag_id_idx").on(table.tagId),
]);
