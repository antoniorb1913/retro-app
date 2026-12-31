import { Routes } from '@angular/router';

export const albumsRoutes: Routes = [
  {
    path: '',
    loadComponent: () => import('./list/list.component').then((m) => m.AlbumListComponent),
  },
  {
    path: 'new',
    loadComponent: () => import('./form/album-form.component').then((m) => m.AlbumFormComponent),
  },
  {
    path: ':id/edit',
    loadComponent: () => import('./form/album-form.component').then((m) => m.AlbumFormComponent),
  },
  {
    path: ':id/cromos/new',
    loadComponent: () =>
      import('./form/album-game-form.component').then((m) => m.AlbumGameFormComponent),
  },
  {
    path: ':id/cromos/:gameId/edit',
    loadComponent: () =>
      import('./form/album-game-form.component').then((m) => m.AlbumGameFormComponent),
  },
  {
    path: ':id/cromos',
    loadComponent: () =>
      import('./manage/manage.component').then((m) => m.AlbumGameManageComponent),
  },
  {
    path: ':id',
    loadComponent: () => import('./detail/detail.component').then((m) => m.AlbumDetailComponent),
  },
];
