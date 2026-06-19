import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterModule } from '@angular/router';
import { GameService } from '../game';

@Component({
  selector: 'app-public-profile',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './public-profile.html',
  styleUrl: './public-profile.css'
})
export class PublicProfile implements OnInit {
  userId!: number;
  profile: any = null;
  reviews: any[] = [];
  averageRating: number = 0;
  isLoading: boolean = true;


  currentUserId: number | null = null;
  isOwnProfile: boolean = false;
  isFollowing: boolean = false;
  isTogglingFollow: boolean = false;


  completedGames: any[] = [];
  playingGames: any[] = [];
  backlogGames: any[] = [];
  favoriteGames: any[] = [];

  completedGamesCount: number = 0;

  constructor(
    private route: ActivatedRoute,
    private gameService: GameService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit() {

      const storedUser = localStorage.getItem('currentUser');

      if (storedUser) {
        this.currentUserId = JSON.parse(storedUser).id;
      }

      this.route.paramMap.subscribe(params => {
        this.userId = Number(params.get('id'));


        this.isOwnProfile = this.currentUserId === this.userId;

        this.loadProfile();


        if (!this.isOwnProfile && this.currentUserId) {
          this.checkFollowStatus();
        }
      });
    }


  checkFollowStatus() {
    if (!this.currentUserId) return;
    this.gameService.checkIfFollowing(this.currentUserId, this.userId).subscribe({
      next: (res) => {
        this.isFollowing = res.isFollowing;
        this.cdr.detectChanges();
      }
    });
  }


  toggleFollow() {
    if (!this.currentUserId || this.isTogglingFollow) return;
    this.isTogglingFollow = true;

    if (this.isFollowing) {

      this.gameService.unfollowUser(this.currentUserId, this.userId).subscribe({
        next: () => {
          this.isFollowing = false;
          this.profile.followersCount--; // Aggiorna il numerino in tempo reale!
          this.isTogglingFollow = false;
          this.cdr.detectChanges();
        },
        error: () => { this.isTogglingFollow = false; }
      });
    } else {

      this.gameService.followUser(this.currentUserId, this.userId).subscribe({
        next: () => {
          this.isFollowing = true;
          this.profile.followersCount++;
          this.isTogglingFollow = false;
          this.cdr.detectChanges();
        },
        error: () => { this.isTogglingFollow = false; }
      });
    }
  }

  loadProfile() {
     this.isLoading = true;

     this.gameService.getPublicProfile(this.userId).subscribe({
       next: (userData) => {
         this.profile = userData;


         this.gameService.getUserReviews(this.userId).subscribe({
           next: (response) => {
             let parsedRevs = typeof response === 'string' ? JSON.parse(response) : response;
             this.reviews = parsedRevs || [];

             if (this.reviews.length > 0) {
                const total = this.reviews.reduce((sum, r) => sum + r.rating, 0);
                this.averageRating = total / this.reviews.length;
             }
             this.cdr.detectChanges();
           }
         });


         this.gameService.getUserLibrary(this.userId).subscribe({
           next: (response) => {
             let library = typeof response === 'string' ? JSON.parse(response) : response;

             if (library && library.length > 0) {
               this.completedGames = library.filter((g: any) => g.status && g.status.toUpperCase() === 'COMPLETATO');
               this.playingGames = library.filter((g: any) => g.status && g.status.toUpperCase() === 'IN_CORSO');
               this.backlogGames = library.filter((g: any) => g.status && g.status.toUpperCase() === 'DA_GIOCARE');
               this.favoriteGames = library.filter((g: any) => g.status && g.status.toUpperCase() === 'PREFERITO');
               this.completedGamesCount = this.completedGames.length;
             }

             this.isLoading = false;
             this.cdr.detectChanges();
           }
         });
       },
       error: () => {
          this.isLoading = false;
          this.cdr.detectChanges();
       }
     });
   }
}
