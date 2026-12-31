import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiService } from '../../core/api.service';
import type { Album, AlbumWrite } from '../../models';

@Injectable({ providedIn: 'root' })
export class AlbumService {
  private readonly api = inject(ApiService);
  private readonly endpoint = 'albums';

  getList(): Observable<Album[]> {
    return this.api.getList<Album>(this.endpoint);
  }

  getById(id: number): Observable<Album> {
    return this.api.getById<Album>(this.endpoint, id);
  }

  create(data: AlbumWrite): Observable<Album> {
    return this.api.create<Album>(this.endpoint, data);
  }

  update(id: number, data: AlbumWrite): Observable<Album> {
    return this.api.update<Album>(this.endpoint, id, data);
  }

  delete(id: number): Observable<void> {
    return this.api.delete(this.endpoint, id);
  }
}
