import { Routes } from '@angular/router';
import { Home } from './home/home';
import { GameDetailComponent } from './game-detail/game-detail';
import { Profile } from './profile/profile';
import { PublicProfile } from './public-profile/public-profile';
import { AdminComponent } from './admin/admin.component';

export const routes: Routes = [
  { path: '', component: Home },
  { path: 'game/:id', component: GameDetailComponent },
  { path: 'profile', component: Profile },
  { path: 'user/:id', component: PublicProfile },
  { path: 'admin', component: AdminComponent },
  { path: '**', redirectTo: '' }
];
