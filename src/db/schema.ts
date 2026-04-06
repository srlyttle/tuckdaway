import { int, text, sqliteTable, primaryKey, index } from "drizzle-orm/sqlite-core";

export const labels = sqliteTable("labels", {
  id: text("id").primaryKey(),
  name: text("name").notNull().unique(),
  createdAt: int("created_at").notNull(),
});

export const contexts = sqliteTable("contexts", {
  id: text("id").primaryKey(),
  name: text("name").notNull().unique(),
  createdAt: int("created_at").notNull(),
});

export const items = sqliteTable(
  "items",
  {
    id: text("id").primaryKey(),
    title: text("title"),
    url: text("url"),
    textContent: text("text_content"),
    contextId: text("context_id").references(() => contexts.id, { onDelete: "set null" }),
    reminderAt: int("reminder_at"),
    isArchived: int("is_archived").notNull().default(0),
    lastReviewedAt: int("last_reviewed_at"),
    createdAt: int("created_at").notNull(),
    updatedAt: int("updated_at").notNull(),
  },
  (t) => [
    index("idx_items_created_at").on(t.createdAt),
    index("idx_items_is_archived").on(t.isArchived),
    index("idx_items_reminder_at").on(t.reminderAt),
    index("idx_items_last_reviewed_at").on(t.lastReviewedAt),
  ]
);

export const itemLabels = sqliteTable(
  "item_labels",
  {
    itemId: text("item_id")
      .notNull()
      .references(() => items.id, { onDelete: "cascade" }),
    labelId: text("label_id")
      .notNull()
      .references(() => labels.id, { onDelete: "cascade" }),
  },
  (t) => [primaryKey({ columns: [t.itemId, t.labelId] })]
);

export type Label = typeof labels.$inferSelect;
export type Context = typeof contexts.$inferSelect;
export type Item = typeof items.$inferSelect;
export type ItemLabel = typeof itemLabels.$inferSelect;

export type ItemWithRelations = Item & {
  labels: Label[];
  context: Context | null;
};
