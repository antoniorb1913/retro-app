export interface AlbumGame {
  id: number;
  album: number;
  title: string;
  release_year: number | null;
  cover: string | null;
  accent_color: string;
  owned: boolean;
  game_id: number | null;
  created_at: string;
  updated_at: string;
}

export interface AlbumGameWrite {
  album: number;
  title: string;
  release_year: number | null;
  cover?: File | null;
}
