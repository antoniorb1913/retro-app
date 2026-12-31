export interface AlbumPreviewGame {
  id: number;
  title: string;
  release_year: number | null;
  cover: string | null;
  accent_color: string;
  owned: boolean;
}

export interface Album {
  id: number;
  name: string;
  total_games: number;
  owned_games: number;
  total_spent: string;
  preview_games: AlbumPreviewGame[];
  created_at: string;
  updated_at: string;
}

export interface AlbumWrite {
  name: string;
}
