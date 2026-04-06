import { db } from "./client";
import { labels, contexts, items, itemLabels } from "./schema";

const SEED_KEY = "seeded_v1";

export async function seedIfNeeded() {
  const existing = await db.select().from(contexts).limit(1);
  if (existing.length > 0) return;

  const now = Date.now();

  const seedContexts = [
    { id: "ctx-golf", name: "Golf Practice", createdAt: now },
    { id: "ctx-gym", name: "Gym Training", createdAt: now },
    { id: "ctx-work", name: "Work", createdAt: now },
  ];

  const seedLabels = [
    { id: "lbl-golf", name: "Golf", createdAt: now },
    { id: "lbl-fitness", name: "Fitness", createdAt: now },
    { id: "lbl-youtube", name: "YouTube", createdAt: now },
    { id: "lbl-social", name: "Social Media", createdAt: now },
    { id: "lbl-marketing", name: "Marketing", createdAt: now },
  ];

  const seedItems = [
    {
      id: "item-1",
      title: "How to chip from the rough",
      url: "https://youtube.com/watch?v=example1",
      textContent: "Great drill for escaping rough lies around the green",
      contextId: "ctx-golf",
      reminderAt: null,
      isArchived: 0,
      lastReviewedAt: null,
      createdAt: now - 1000 * 60 * 60 * 3,
      updatedAt: now - 1000 * 60 * 60 * 3,
    },
    {
      id: "item-2",
      title: "Best gym playlist 2025",
      url: "https://spotify.com/playlist/example",
      textContent: "High energy tracks for heavy lifting sessions",
      contextId: "ctx-gym",
      reminderAt: null,
      isArchived: 0,
      lastReviewedAt: null,
      createdAt: now - 1000 * 60 * 60 * 24 * 7,
      updatedAt: now - 1000 * 60 * 60 * 24 * 7,
    },
    {
      id: "item-3",
      title: "Social media strategy for 2025",
      url: "https://youtube.com/watch?v=example3",
      textContent: "Step by step guide to building a content calendar",
      contextId: null,
      reminderAt: null,
      isArchived: 0,
      lastReviewedAt: null,
      createdAt: now - 1000 * 60 * 60 * 24 * 14,
      updatedAt: now - 1000 * 60 * 60 * 24 * 14,
    },
    {
      id: "item-4",
      title: "Bunker technique drill",
      url: "https://instagram.com/p/example",
      textContent: "Open stance, open face, follow through high",
      contextId: "ctx-golf",
      reminderAt: null,
      isArchived: 0,
      lastReviewedAt: null,
      createdAt: now - 1000 * 60 * 60 * 24 * 40,
      updatedAt: now - 1000 * 60 * 60 * 24 * 40,
    },
    {
      id: "item-5",
      title: "Progressive overload explained",
      url: "https://youtube.com/watch?v=example5",
      textContent: "Why increasing load over time is the key to muscle growth",
      contextId: "ctx-gym",
      reminderAt: null,
      isArchived: 0,
      lastReviewedAt: null,
      createdAt: now - 1000 * 60 * 60 * 24 * 45,
      updatedAt: now - 1000 * 60 * 60 * 24 * 45,
    },
  ];

  const seedItemLabels = [
    { itemId: "item-1", labelId: "lbl-golf" },
    { itemId: "item-1", labelId: "lbl-youtube" },
    { itemId: "item-2", labelId: "lbl-fitness" },
    { itemId: "item-3", labelId: "lbl-marketing" },
    { itemId: "item-3", labelId: "lbl-social" },
    { itemId: "item-4", labelId: "lbl-golf" },
    { itemId: "item-4", labelId: "lbl-social" },
    { itemId: "item-5", labelId: "lbl-fitness" },
    { itemId: "item-5", labelId: "lbl-youtube" },
  ];

  await db.insert(contexts).values(seedContexts);
  await db.insert(labels).values(seedLabels);
  await db.insert(items).values(seedItems);
  await db.insert(itemLabels).values(seedItemLabels);
}
