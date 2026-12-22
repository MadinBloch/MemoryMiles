"use server";

import { revalidatePath } from "next/cache";
import { asc, eq, inArray } from "drizzle-orm";
import { requireAdmin } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { albums, media, sections } from "@/lib/db/schema";
import { deleteStoredObject } from "@/lib/storage";
import { slugify } from "@/lib/slug";

export async function createSection(formData: FormData) {
  await requireAdmin();
  const title = String(formData.get("title") ?? "").trim();
  const description = String(formData.get("description") ?? "").trim();
  if (title.length < 2 || title.length > 120) throw new Error("Section title must be 2–120 characters.");
  const db = getDb();
  const existing = await db.select({ id: sections.id }).from(sections);
  await db.insert(sections).values({
    title, slug: `${slugify(title)}-${crypto.randomUUID().slice(0, 6)}`,
    description: description || null, sortOrder: existing.length,
  });
  revalidatePath("/dashboard");
}

export async function updateSection(formData: FormData) {
  await requireAdmin();
  const id = String(formData.get("id") ?? "");
  const title = String(formData.get("title") ?? "").trim();
  const description = String(formData.get("description") ?? "").trim();
  if (!id || title.length < 2 || title.length > 120) throw new Error("Invalid section details.");
  await getDb().update(sections).set({
    title, description: description || null, updatedAt: new Date(),
  }).where(eq(sections.id, id));
  revalidatePath("/dashboard");
}

export async function deleteSection(formData: FormData) {
  await requireAdmin();
  const id = String(formData.get("id") ?? "");
  if (!id) throw new Error("Section ID is required.");
  const db = getDb();
  const childAlbums = await db.select({ id: albums.id }).from(albums).where(eq(albums.sectionId, id));
  const albumIds = childAlbums.map((album) => album.id);
  if (albumIds.length) {
    const files = await db.select({ objectKey: media.objectKey }).from(media).where(inArray(media.albumId, albumIds));
    await Promise.all(files.map((file) => deleteStoredObject(file.objectKey)));
  }
  await db.delete(sections).where(eq(sections.id, id));
  revalidatePath("/dashboard");
}

export async function createAlbum(formData: FormData) {
  await requireAdmin();
  const sectionId = String(formData.get("sectionId") ?? "");
  const title = String(formData.get("title") ?? "").trim();
  const description = String(formData.get("description") ?? "").trim();
  const location = String(formData.get("location") ?? "").trim();
  const startDate = String(formData.get("startDate") ?? "");
  const endDate = String(formData.get("endDate") ?? "");
  if (!sectionId || title.length < 2 || title.length > 160) throw new Error("Select a collection and enter a valid album title.");
  if (startDate && endDate && endDate < startDate) throw new Error("End date cannot be before start date.");
  const db = getDb();
  const [section] = await db.select({ id: sections.id }).from(sections).where(eq(sections.id, sectionId)).limit(1);
  if (!section) throw new Error("Selected collection was not found.");
  const existingAlbums = await db.select({ id: albums.id }).from(albums).where(eq(albums.sectionId, sectionId));
  await db.insert(albums).values({
    sectionId, title, slug: `${slugify(title)}-${crypto.randomUUID().slice(0, 6)}`,
    description: description || null, location: location || null,
    startDate: startDate || null, endDate: endDate || null, sortOrder: existingAlbums.length,
  });
  revalidatePath("/dashboard");
}

export async function updateAlbum(formData: FormData) {
  await requireAdmin();
  const id = String(formData.get("id") ?? "");
  const title = String(formData.get("title") ?? "").trim();
  const description = String(formData.get("description") ?? "").trim();
  const location = String(formData.get("location") ?? "").trim();
  const startDate = String(formData.get("startDate") ?? "");
  const endDate = String(formData.get("endDate") ?? "");
  if (!id || title.length < 2 || title.length > 160) throw new Error("Invalid album details.");
  if (startDate && endDate && endDate < startDate) throw new Error("End date cannot be before start date.");
  await getDb().update(albums).set({
    title, description: description || null, location: location || null,
    startDate: startDate || null, endDate: endDate || null, updatedAt: new Date(),
  }).where(eq(albums.id, id));
  revalidatePath("/dashboard");
  revalidatePath(`/dashboard/${id}`);
}

export async function deleteAlbum(formData: FormData) {
  await requireAdmin();
  const id = String(formData.get("id") ?? "");
  if (!id) throw new Error("Album ID is required.");
  const db = getDb();
  const files = await db.select({ objectKey: media.objectKey }).from(media).where(eq(media.albumId, id));
  await Promise.all(files.map((file) => deleteStoredObject(file.objectKey)));
  await db.delete(albums).where(eq(albums.id, id));
  revalidatePath("/dashboard");
}

export async function reorderSections(ids: string[]) {
  await requireAdmin();
  if (ids.length > 200 || new Set(ids).size !== ids.length) throw new Error("Invalid section order.");
  const db = getDb();
  await Promise.all(ids.map((id, index) =>
    db.update(sections).set({ sortOrder: index, updatedAt: new Date() }).where(eq(sections.id, id)),
  ));
  revalidatePath("/dashboard");
}
export async function moveSection(formData: FormData) {
  await requireAdmin();
  const id = String(formData.get("id") ?? "");
  const direction = String(formData.get("direction") ?? "");
  if (!id || (direction !== "up" && direction !== "down")) throw new Error("Invalid section move.");
  const db = getDb();
  const rows = await db.select({ id: sections.id }).from(sections)
    .orderBy(asc(sections.sortOrder), asc(sections.createdAt));
  const index = rows.findIndex((row) => row.id === id);
  const targetIndex = direction === "up" ? index - 1 : index + 1;
  if (index < 0 || targetIndex < 0 || targetIndex >= rows.length) return;
  const reordered = [...rows];
  [reordered[index], reordered[targetIndex]] = [reordered[targetIndex], reordered[index]];
  await Promise.all(reordered.map((row, position) =>
    db.update(sections).set({ sortOrder: position, updatedAt: new Date() }).where(eq(sections.id, row.id)),
  ));
  revalidatePath("/dashboard");
}

export async function moveAlbum(formData: FormData) {
  await requireAdmin();
  const id = String(formData.get("id") ?? "");
  const direction = String(formData.get("direction") ?? "");
  if (!id || (direction !== "up" && direction !== "down")) throw new Error("Invalid album move.");
  const db = getDb();
  const [current] = await db.select({ sectionId: albums.sectionId }).from(albums).where(eq(albums.id, id)).limit(1);
  if (!current) throw new Error("Album not found.");
  const rows = await db.select({ id: albums.id }).from(albums)
    .where(eq(albums.sectionId, current.sectionId))
    .orderBy(asc(albums.sortOrder), asc(albums.createdAt));
  const index = rows.findIndex((row) => row.id === id);
  const targetIndex = direction === "up" ? index - 1 : index + 1;
  if (index < 0 || targetIndex < 0 || targetIndex >= rows.length) return;
  const reordered = [...rows];
  [reordered[index], reordered[targetIndex]] = [reordered[targetIndex], reordered[index]];
  await Promise.all(reordered.map((row, position) =>
    db.update(albums).set({ sortOrder: position, updatedAt: new Date() }).where(eq(albums.id, row.id)),
  ));
  revalidatePath("/dashboard");
}


export async function deleteMedia(formData: FormData) {
  await requireAdmin();
  const id = String(formData.get("id") ?? "");
  if (!id) throw new Error("Media ID is required.");
  const db = getDb();
  const [item] = await db.select({ id: media.id, albumId: media.albumId, objectKey: media.objectKey })
    .from(media).where(eq(media.id, id)).limit(1);
  if (!item) throw new Error("File not found.");
  await deleteStoredObject(item.objectKey);
  await db.delete(media).where(eq(media.id, id));
  revalidatePath(`/dashboard/${item.albumId}`);
  revalidatePath("/");
  revalidatePath(`/albums/${item.albumId}`);
}


export async function deleteMediaBulk(formData: FormData) {
  await requireAdmin();
  const albumId = String(formData.get("albumId") ?? "");
  const ids = [...new Set(formData.getAll("ids").map((value) => String(value)).filter(Boolean))];
  if (!albumId || ids.length === 0) throw new Error("Select at least one file.");
  if (ids.length > 500) throw new Error("You can delete up to 500 files at a time.");
  const db = getDb();
  const selected = await db.select({ id: media.id, albumId: media.albumId, objectKey: media.objectKey })
    .from(media).where(inArray(media.id, ids));
  if (selected.length !== ids.length || selected.some((item) => item.albumId !== albumId)) {
    throw new Error("Some selected files were not found in this album.");
  }
  await Promise.all(selected.map((item) => deleteStoredObject(item.objectKey)));
  await db.delete(media).where(inArray(media.id, ids));
  revalidatePath(`/dashboard/${albumId}`);
  revalidatePath("/");
  revalidatePath(`/albums/${albumId}`);
}
