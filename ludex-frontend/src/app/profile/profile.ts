import { Component, OnInit ,ChangeDetectorRef} from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { AuthService } from '../auth.service';
import { GameService } from '../game';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-profile',
  standalone: true,
  imports: [CommonModule, RouterModule, FormsModule],
  templateUrl: './profile.html',
  styleUrl: './profile.css'
})
export class Profile implements OnInit {
  user: any = null;

  daGiocare: any[] = [];
  inCorso: any[] = [];
  completati: any[] = [];
  preferiti: any[] = [];

  showListModal = false;
  modalTitle = '';
  modalGames: any[] = [];

  openDropdownId: number | null = null;


  showReviewModal = false;
  reviewGame: any = null;
  reviewRating: number = 10;
  reviewText: string = '';


  constructor(
    private authService: AuthService,
    private gameService: GameService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit() {
    this.authService.currentUser$.subscribe(currentUser => {
      this.user = currentUser;
      if (this.user) {
        this.loadUserLibrary();
      }
    });
  }

  loadUserLibrary() {
      this.gameService.getUserLibrary(this.user.id).subscribe({
        next: (libraryItems: any[]) => {
          this.daGiocare = [];
          this.inCorso = [];
          this.completati = [];
          this.preferiti = [];

          for (let item of libraryItems) {
            const gameObj = {
              id: item.gameId,
              name: item.gameName,
              coverImageId: item.coverImageId
            };

            if (item.status === 'DA_GIOCARE') {
              this.daGiocare.push(gameObj);
            } else if (item.status === 'IN_CORSO') {
              this.inCorso.push(gameObj);
            } else if (item.status === 'COMPLETATO') {
              this.completati.push(gameObj);
            } else if (item.status === 'PREFERITO') {
              this.preferiti.push(gameObj);
            }
          }
          this.cdr.detectChanges();
        },
        error: (err) => {
          console.error('Errore nel caricamento della libreria:', err);
        }
      });
    }

    removeGame(gameId: number, event: Event) {
      event.stopPropagation();
      if (confirm("Vuoi davvero rimuovere questo gioco dalla tua libreria? 🗑️")) {
        this.gameService.removeFromUserLibrary(this.user.id, gameId).subscribe({
          next: (response) => {
            this.loadUserLibrary();
          },
          error: (err) => {
            alert("Non è stato possibile rimuovere il gioco.");
          }
        });
      }
    }

    toggleDropdown(gameId: number, event: Event) {
      event.stopPropagation();
      this.openDropdownId = this.openDropdownId === gameId ? null : gameId;
    }

    changeGameStatus(game: any, newStatus: string, event: Event) {
      event.stopPropagation();
      this.openDropdownId = null;

      const payload = {
        userId: this.user.id,
        gameId: game.id,
        gameName: game.name,
        coverImageId: game.coverImageId,
        status: newStatus
      };

      this.gameService.addToUserLibrary(payload).subscribe({
        next: (response) => {
          this.loadUserLibrary();


          if (newStatus === 'COMPLETATO') {
            this.openReviewModal(game);
          }
        },
        error: (err) => {
          alert("Si è verificato un errore nello spostamento.");
        }
      });
    }

  openListModal(title: string, games: any[]) {
    this.modalTitle = title;
    this.modalGames = games;
    this.showListModal = true;
  }

  closeListModal() {
    this.showListModal = false;
  }

  openReviewModal(game: any) {
    this.reviewGame = game;
    this.reviewRating = 10;
    this.reviewText = '';
    this.showReviewModal = true;
  }

  closeReviewModal() {
    this.showReviewModal = false;
    this.reviewGame = null;
  }

 submitReview() {
     const reviewPayload = {
       userId: this.user.id,
       gameId: this.reviewGame.id,
       gameName: this.reviewGame.name,
       rating: this.reviewRating,
       reviewText: this.reviewText
     };

     console.log("SPEDISCO LA RECENSIONE A JAVA:", reviewPayload);

     this.gameService.addReview(reviewPayload).subscribe({
       next: (response) => {
         alert(response);
         this.closeReviewModal();
       },
       error: (err) => {
         console.error("ERRORE COMPLETO DAL SERVER:", err);

         const errorMsg = err.error && typeof err.error === 'string'
                          ? err.error
                          : 'Errore di connessione con il server Java. Controlla la console di IntelliJ!';
         alert(errorMsg);
       }
     });
   }
}
