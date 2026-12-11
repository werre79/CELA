import { Routes } from '@angular/router';
import { HomeComponent } from './components/home.component';
import { ProjectDetailsComponent } from './components/project-details.component';
import { PublicationsComponent } from './components/publications.component';
import { ArticleDetailsComponent } from './components/article-details.component';
import { authGuard } from './guards/auth.guard';

export const routes: Routes = [
  { path: '', component: HomeComponent },
  { path: 'publications', component: PublicationsComponent },
  { path: 'news/:id', component: ArticleDetailsComponent },
  { path: 'publication/:id', component: ArticleDetailsComponent },
  { path: 'project/:id', component: ProjectDetailsComponent },

  // Вхід і адмінка вантажаться окремими чанками: відвідувачі сайту їх не завантажують
  {
    path: 'login',
    loadComponent: () => import('./components/login.component').then(m => m.LoginComponent)
  },
  {
    path: 'admin/add',
    canActivate: [authGuard],
    loadComponent: () => import('./components/admin-project.component').then(m => m.AdminProjectComponent)
  },
  {
    path: 'admin/team',
    canActivate: [authGuard],
    loadComponent: () => import('./components/admin-team.component').then(m => m.AdminTeamComponent)
  },
  {
    path: 'admin/edit-project/:id',
    canActivate: [authGuard],
    loadComponent: () => import('./components/admin-edit-project.component').then(m => m.AdminEditProjectComponent)
  },
  {
    path: 'admin/edit-news/:id',
    canActivate: [authGuard],
    loadComponent: () => import('./components/admin-edit-news.component').then(m => m.AdminEditNewsComponent)
  },
  {
    path: 'admin/edit-publication/:id',
    canActivate: [authGuard],
    loadComponent: () => import('./components/admin-edit-publication.component').then(m => m.AdminEditPublicationComponent)
  },
  { path: '**', redirectTo: '' }
];
