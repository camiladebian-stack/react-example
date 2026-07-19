import { AppData, Poem, WishlistItem, LittleObservation, SpotifyPlaylists } from "../types.js";

const BASE_URL = ""; // Relative paths to the same origin

export async function fetchAppData(): Promise<AppData> {
  const res = await fetch(`${BASE_URL}/api/data`);
  if (!res.ok) throw new Error("Failed to fetch shared space data");
  return res.json();
}

export async function addPoem(poem: Omit<Poem, "id">): Promise<Poem> {
  const res = await fetch(`${BASE_URL}/api/poems`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(poem),
  });
  if (!res.ok) throw new Error("Failed to save poem");
  return res.json();
}

export async function updatePoem(id: string, poem: Partial<Poem>): Promise<Poem> {
  const res = await fetch(`${BASE_URL}/api/poems/${id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(poem),
  });
  if (!res.ok) throw new Error("Failed to update poem");
  return res.json();
}

export async function deletePoem(id: string): Promise<void> {
  const res = await fetch(`${BASE_URL}/api/poems/${id}`, {
    method: "DELETE",
  });
  if (!res.ok) throw new Error("Failed to delete poem");
}

export async function updatePlaylists(playlists: Partial<SpotifyPlaylists>): Promise<SpotifyPlaylists> {
  const res = await fetch(`${BASE_URL}/api/playlists`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(playlists),
  });
  if (!res.ok) throw new Error("Failed to update playlists");
  return res.json();
}

export async function addWishlistItem(item: {
  title: string;
  category: string;
  addedBy: string;
  status?: string;
}): Promise<WishlistItem> {
  const res = await fetch(`${BASE_URL}/api/wishlist`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(item),
  });
  if (!res.ok) throw new Error("Failed to add plans item");
  return res.json();
}

export async function updateWishlistItemStatus(id: string, status: string): Promise<WishlistItem> {
  const res = await fetch(`${BASE_URL}/api/wishlist/${id}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ status }),
  });
  if (!res.ok) throw new Error("Failed to update status");
  return res.json();
}

export async function updateWishlistItem(id: string, updates: Partial<WishlistItem>): Promise<WishlistItem> {
  const res = await fetch(`${BASE_URL}/api/wishlist/${id}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(updates),
  });
  if (!res.ok) throw new Error("Failed to update wishlist item");
  return res.json();
}

export async function deleteWishlistItem(id: string): Promise<void> {
  const res = await fetch(`${BASE_URL}/api/wishlist/${id}`, {
    method: "DELETE",
  });
  if (!res.ok) throw new Error("Failed to delete plan item");
}

export async function addObservation(content: string): Promise<LittleObservation> {
  const res = await fetch(`${BASE_URL}/api/observations`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ content }),
  });
  if (!res.ok) throw new Error("Failed to save observation");
  return res.json();
}

export async function updateObservation(id: string, content: string): Promise<LittleObservation> {
  const res = await fetch(`${BASE_URL}/api/observations/${id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ content }),
  });
  if (!res.ok) throw new Error("Failed to update observation");
  return res.json();
}

export async function deleteObservation(id: string): Promise<void> {
  const res = await fetch(`${BASE_URL}/api/observations/${id}`, {
    method: "DELETE",
  });
  if (!res.ok) throw new Error("Failed to delete observation");
}

export async function uploadAudio(base64Data: string, poemId?: string): Promise<{ success: boolean; url: string }> {
  const res = await fetch(`${BASE_URL}/api/upload-audio`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ audioData: base64Data, poemId }),
  });
  if (!res.ok) throw new Error("Failed to upload audio");
  return res.json();
}
