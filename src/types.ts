export interface Poem {
  id: string;
  title: string;
  date: string;
  tag?: string;
  content: string;
  audioUrl?: string; // Static path or database reference
  isVoiceRecorded?: boolean;
}

export interface SpotifyPlaylists {
  mi: string;
  su: string;
  nuestra: string;
}

export type WishlistCategory = "PELÍCULAS" | "JUEGOS" | "OTRAS COSAS";
export type WishlistStatus = "algún día" | "tenemos que hacerlo" | "en progreso" | "hecho";

export interface WishlistItem {
  id: string;
  title: string;
  category: WishlistCategory;
  addedBy: string;
  status: WishlistStatus;
  createdAt: string;
}

export interface LittleObservation {
  id: string;
  content: string;
  date: string;
}

export interface AppData {
  poems: Poem[];
  playlists: SpotifyPlaylists;
  wishlist: WishlistItem[];
  observations: LittleObservation[];
}
