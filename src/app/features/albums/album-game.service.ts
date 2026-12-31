import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiService } from '../../core/api.service';
import type { AlbumGame, AlbumGameWrite } from '../../models';

@Injectable({ providedIn: 'root' })
export class AlbumGameService {
  private readonly api = inject(ApiService);
  private readonly endpoint = 'album-games';

  getByAlbum(albumId: number): Observable<AlbumGame[]> {
    return this.api.getList<AlbumGame>(this.endpoint, { album: albumId });
  }

  getById(id: number): Observable<AlbumGame> {
    return this.api.getById<AlbumGame>(this.endpoint, id);
  }

  create(data: AlbumGameWrite): Observable<AlbumGame> {
    return this.api.upload<AlbumGame>(this.endpoint, this.buildFormData(data));
  }

  update(id: number, data: AlbumGameWrite): Observable<AlbumGame> {
    return this.api.patch<AlbumGame>(this.endpoint, id, this.buildFormData(data));
  }

  delete(id: number): Observable<void> {
    return this.api.delete(this.endpoint, id);
  }

  private buildFormData(data: AlbumGameWrite): FormData {
    const formData = new FormData();
    formData.append('album', String(data.album));
    formData.append('title', data.title);
    formData.append('release_year', data.release_year === null ? '' : String(data.release_year));

    if (data.cover) {
      formData.append('cover', data.cover);
    }

    return formData;
  }
}
