import { Component, OnInit, ChangeDetectorRef, HostListener, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { GameService } from '../game';
import { Subject, Subscription } from 'rxjs';
import { debounceTime, distinctUntilChanged } from 'rxjs/operators';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [CommonModule, RouterModule, FormsModule],
  templateUrl: './home.html',
  styleUrl: './home.css'
})
export class Home implements OnInit, OnDestroy {

  trendingGames: any[] = [];
  offset: number = 0;
  isLoading: boolean = false;
  hasMoreGames: boolean = true;

  searchQuery: string = '';
  games: any[] = [];

  showFilters: boolean = false;
  selectedGenres: number[] = [];
  selectedSort: string = 'popularity desc';


  private searchSubject = new Subject<string>();
  private searchSubscription!: Subscription;

  genresList = [
    { id: 12, name: 'RPG' }, { id: 31, name: 'Avventura' }, { id: 5, name: 'Sparatutto' },
    { id: 8, name: 'Platform' }, { id: 10, name: 'Corse' }, { id: 14, name: 'Sport' },
    { id: 4, name: 'Picchiaduro' }, { id: 15, name: 'Strategia' }, { id: 32, name: 'Indie' },
    { id: 33, name: 'Arcade' }
  ];

  sortOptions = [
    { value: 'popularity desc', label: '🔥 Popolari' },
    { value: 'first_release_date desc', label: '✨ Nuove Uscite' },
    { value: 'aggregated_rating desc', label: '🏆 Critica' },
    { value: 'rating desc', label: '❤️ Giocatori' }
  ];

  constructor(
    private gameService: GameService,
    private cdr: ChangeDetectorRef,
    private router: Router
  ) {}

  ngOnInit() {
    this.loadGames();

    this.searchSubscription = this.searchSubject.pipe(
      debounceTime(600),
      distinctUntilChanged()
    ).subscribe(term => {
      if (term.trim() === '') {
        this.clearSearch();
      } else {
        this.executeSearch();
      }
    });

    if (this.gameService.currentSearch) {
      this.gameService.currentSearch.subscribe((term: string) => {
        this.searchQuery = term;

        this.searchSubject.next(term);
      });
    }
  }

  ngOnDestroy() {
    if (this.searchSubscription) {
      this.searchSubscription.unsubscribe();
    }
  }

  onSearchInput(term: string) {
    this.searchSubject.next(term);
  }

  onSearch() {
    this.executeSearch();
  }

  private executeSearch() {

      this.isLoading = true;
      this.cdr.detectChanges();

      this.gameService.getGames(this.searchQuery, this.selectedGenres, this.selectedSort).subscribe({
        next: (data) => {
          this.games = typeof data === 'string' ? JSON.parse(data) : data;
          this.isLoading = false;
          this.cdr.detectChanges();
        },
        error: (err) => {
          console.error('Errore ricerca:', err);
          this.isLoading = false;
          this.cdr.detectChanges();
        }
      });
    }

  clearSearch() {
    this.searchQuery = '';
    this.games = [];
    this.selectedGenres = [];
    this.selectedSort = 'popularity desc';
    this.isLoading = false;

    if (this.trendingGames.length === 0) {
      this.offset = 0;
      this.hasMoreGames = true;
      this.loadGames();
    }
    this.cdr.detectChanges();
  }

  isNewGame(releaseDateInSeconds: number): boolean {
    if (!releaseDateInSeconds) return false;


    const dataUscita = releaseDateInSeconds * 1000;


    const trentaGiorniFa = Date.now() - (30 * 24 * 60 * 60 * 1000);


    return dataUscita >= trentaGiorniFa;
  }

  toggleGenre(genreId: number) {
    const index = this.selectedGenres.indexOf(genreId);
    if (index === -1) {
      this.selectedGenres.push(genreId);
    } else {
      this.selectedGenres.splice(index, 1);
    }
  }

  goToDetail(gameId: number) {
    this.router.navigate(['/game', gameId]);
  }

 loadGames() {
     if (this.isLoading || !this.hasMoreGames) return;

     if (this.offset >= 500) {
       this.hasMoreGames = false;
       return;
     }

     this.isLoading = true;
     this.cdr.detectChanges();

     this.gameService.getTrendingGames(this.offset).subscribe({
       next: (datiVeri) => {
         let nuoviGiochi = typeof datiVeri === 'string' ? JSON.parse(datiVeri) : datiVeri;

         if (nuoviGiochi.length === 0) {
           this.hasMoreGames = false;
           this.isLoading = false;
           this.cdr.detectChanges();
           return;
         }

         let giochiUnici = nuoviGiochi.filter((nuovoGioco: any) =>
           !this.trendingGames.some((giocoSalvato: any) => giocoSalvato.id === nuovoGioco.id)
         );

         // ECCO LA CORREZIONE: Ricreiamo l'array!
         // Angular se ne accorge all'istante (niente più click) e, grazie
         // al nuovo HTML che abbiamo scritto, NON salterà più verso l'alto!
         this.trendingGames = [...this.trendingGames, ...giochiUnici];

         this.offset += 50;
         this.isLoading = false;
         this.cdr.detectChanges();
       },
       error: (errore) => {
         console.error("Errore tendenza:", errore);
         this.isLoading = false;
         this.cdr.detectChanges();
       }
     });
   }

  @HostListener('window:scroll', [])
  onScroll(): void {
    if (this.games.length === 0 && (window.innerHeight + window.scrollY) >= document.body.offsetHeight - 200) {
      this.loadGames();
    }
  }
}
