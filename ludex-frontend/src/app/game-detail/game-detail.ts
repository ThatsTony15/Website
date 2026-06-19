import { Component, OnInit, ChangeDetectorRef, ViewChild, ElementRef, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterModule } from '@angular/router';
import { GameService } from '../game';
import { Subscription, interval } from 'rxjs';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';
import { AuthService } from '../auth.service';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-game-detail',
  standalone: true,
  imports: [CommonModule, RouterModule, FormsModule],
  templateUrl: './game-detail.html',
  styleUrl: './game-detail.css'
})
export class GameDetailComponent implements OnInit, OnDestroy {
  currentUser: any = null;
  game: any = null;
  isLoading: boolean = true;
  selectedImage: string | null = null;
  showDropdown = false;
  reviews: any[] = [];


  @ViewChild('carousel', { static: false }) carouselElement!: ElementRef;
  @ViewChild('similarCarousel', { static: false }) similarCarouselElement!: ElementRef;
  @ViewChild('collectionCarousel', { static: false }) collectionCarouselElement!: ElementRef;


  canScrollCollectionLeft = false;
  canScrollCollectionRight = true;
  canScrollSimilarLeft = false;
  canScrollSimilarRight = true;

  private carouselSubscription: Subscription | null = null;
  private scrollAmount = 0;
  private readonly SCROLL_STEP = 300;
  private readonly SCROLL_INTERVAL = 4000;


  showReviewModal = false;
  reviewData = { rating: 10, reviewText: '' };
  hoverRating = 0;
  isSubmittingReview = false;

  constructor(
    private route: ActivatedRoute,
    private gameService: GameService,
    private cdr: ChangeDetectorRef,
    private sanitizer: DomSanitizer,
    private authService: AuthService
  ) {}

  ngOnInit() {
    this.currentUser = this.authService.getCurrentUser();
    this.route.paramMap.subscribe(params => {
      const id = params.get('id');
      if (id) {
        this.isLoading = true;
        this.game = null;
        this.stopAutomaticScroll();
        this.cdr.detectChanges();
        this.loadGameDetails(+id);
      }
    });
  }

  ngOnDestroy() {
    this.stopAutomaticScroll();
  }

  loadGameDetails(id: number) {
    this.gameService.getGameById(id).subscribe({
      next: (response) => {
        const res = typeof response === 'string' ? JSON.parse(response) : response;
        if (res && res.length > 0) {
          this.game = res[0];


          this.game.saga = null;
          let rawSaga = null;

          if (this.game.collections && this.game.collections.length > 0) {
            rawSaga = this.game.collections[0];
          } else if (this.game.franchises && this.game.franchises.length > 0) {
            rawSaga = this.game.franchises[0];
          }

          if (rawSaga && rawSaga.games) {
            rawSaga.games = rawSaga.games.filter((g: any) => {
              const isValidCategory = g.category === 0 || g.category === 8 || g.category === 9 || g.category === undefined;
              const nameLower = g.name.toLowerCase();
              const isSpecialEdition = nameLower.includes('edition') || nameLower.includes('season pass') ||
                                       nameLower.includes('deluxe') || nameLower.includes('ultimate') ||
                                       nameLower.includes('gold') || nameLower.includes('bundle') ||
                                       nameLower.includes('pack');
              return isValidCategory && !isSpecialEdition;
            });
            this.game.saga = rawSaga;
          }

          this.isLoading = false;
          this.cdr.detectChanges();
          this.startAutomaticScroll();


          this.loadReviews(id);

          setTimeout(() => {
            this.checkScrollStateSimilar();
            this.checkScrollStateCollection();
          }, 200);
        }
      },
      error: (err) => {
        this.isLoading = false;
        this.cdr.detectChanges();
        console.error("Errore nel caricamento:", err);
      }
    });
  }

  loadReviews(gameId: number) {
      this.gameService.getGameReviews(gameId).subscribe({
        next: (response) => {
          this.reviews = typeof response === 'string' ? JSON.parse(response) : response;
          this.cdr.detectChanges();
        },
        error: (err) => {
          console.error("Errore nel caricamento recensioni", err);
          this.cdr.detectChanges();
        }
      });
    }

deleteReview(reviewId: number) {
    if (confirm("Sei sicuro di voler eliminare questa recensione? 🗑️")) {
      this.gameService.deleteReview(reviewId).subscribe({
        next: (res) => {
          alert(res);
          this.loadReviews(this.game.id);
          this.cdr.detectChanges();
        },
        error: (err) => {
          alert("Errore durante la cancellazione");
          this.cdr.detectChanges();
        }
      });
    }
  }

  openReviewModal() {
    if (!this.currentUser) {
      alert("Devi accedere per scrivere una recensione! 🔒");
      return;
    }
    const hasReviewed = this.reviews.some(r => r.userId === this.currentUser.id);
    if (hasReviewed) {
      alert("Hai già recensito questo gioco! Per modificarla, vai sul tuo profilo.");
      return;
    }
    this.reviewData = { rating: 10, reviewText: '' };
    this.showReviewModal = true;
  }

  closeReviewModal() {
    this.showReviewModal = false;
  }

  setRating(val: number) { this.reviewData.rating = val; }
  setHoverRating(val: number) { this.hoverRating = val; }

  submitReview() {
      this.isSubmittingReview = true;
      const payload = {
        userId: this.currentUser.id,
        gameId: this.game.id,
        gameName: this.game.name,
        rating: this.reviewData.rating,
        reviewText: this.reviewData.reviewText
      };

      this.gameService.addReview(payload).subscribe({
        next: (res) => {
          alert("Recensione pubblicata con successo! ⭐");
          this.showReviewModal = false;
          this.isSubmittingReview = false;
          this.loadReviews(this.game.id);
          this.cdr.detectChanges();
        },
        error: (err) => {
          alert(err.error || "Errore durante il salvataggio.");
          this.isSubmittingReview = false;
          this.cdr.detectChanges();
        }
      });
  }

  toggleDropdown() {
    this.showDropdown = !this.showDropdown;
  }

  addToLibrary(status: string) {
      this.showDropdown = false;

      if (!this.currentUser) {
        alert("Devi effettuare l'accesso per salvare i giochi! 🔒");
        return;
      }

      let stringaCopertina = null;
      if (this.game.cover) {
        if (this.game.cover.image_id) {
          stringaCopertina = this.game.cover.image_id;
        } else if (typeof this.game.cover === 'string' && this.game.cover.length > 3 && this.game.cover !== 'nocover' && this.game.cover !== '[object Object]') {
          stringaCopertina = this.game.cover;
        }
      }

      const payload = {
        userId: this.currentUser.id,
        gameId: this.game.id,
        gameName: this.game.name,
        coverImageId: stringaCopertina,
        status: status
      };

      this.gameService.addToUserLibrary(payload).subscribe({
        next: (response) => {

          alert(response + " 🎮");
        },
        error: (err) => {
          console.error('Errore dal server:', err);
          alert(err.error ? err.error : 'Si è verificato un errore.');
        }
      });
    }

  // ==========================================
  // LOGICA CAROSELLI SCORRIMENTO
  // ==========================================
  manualScroll(direction: 'left' | 'right') {
    if (!this.carouselElement) return;
    const nativeElement = this.carouselElement.nativeElement;
    const scrollAmt = 400;
    if (direction === 'left') {
      nativeElement.scrollBy({ left: -scrollAmt, behavior: 'smooth' });
    } else {
      nativeElement.scrollBy({ left: scrollAmt, behavior: 'smooth' });
    }
  }

  private startAutomaticScroll() {
    if (!this.game || !this.game.screenshots || this.game.screenshots.length <= 1) return;
    this.carouselSubscription = interval(this.SCROLL_INTERVAL).subscribe(() => {
      this.scrollCarousel();
    });
  }

  private stopAutomaticScroll() {
    if (this.carouselSubscription) {
      this.carouselSubscription.unsubscribe();
      this.carouselSubscription = null;
    }
    this.scrollAmount = 0;
  }

  private scrollCarousel() {
    if (!this.carouselElement) return;
    const nativeElement = this.carouselElement.nativeElement;
    const maxScroll = nativeElement.scrollWidth - nativeElement.clientWidth;

    this.scrollAmount += this.SCROLL_STEP;
    if (this.scrollAmount > maxScroll) {
      this.scrollAmount = 0;
    }

    nativeElement.scrollTo({
      left: this.scrollAmount,
      behavior: 'smooth'
    });
  }

  manualScrollSimilar(direction: 'left' | 'right') {
    if (!this.similarCarouselElement) return;
    const element = this.similarCarouselElement.nativeElement;
    const scrollAmt = element.clientWidth;
    if (direction === 'left') {
      element.scrollBy({ left: -scrollAmt, behavior: 'smooth' });
    } else {
      element.scrollBy({ left: scrollAmt, behavior: 'smooth' });
    }
  }

  checkScrollStateSimilar() {
    if (!this.similarCarouselElement) return;
    const element = this.similarCarouselElement.nativeElement;
    const scrollLeft = Math.ceil(element.scrollLeft);
    const scrollWidth = element.scrollWidth;
    const clientWidth = element.clientWidth;
    const tolerance = 5;
    this.canScrollSimilarLeft = scrollLeft > tolerance;
    this.canScrollSimilarRight = (scrollLeft + clientWidth) < (scrollWidth - tolerance);
    this.cdr.detectChanges();
  }

  manualScrollCollection(direction: 'left' | 'right') {
    if (!this.collectionCarouselElement) return;
    const element = this.collectionCarouselElement.nativeElement;
    const scrollAmt = element.clientWidth;
    if (direction === 'left') {
      element.scrollBy({ left: -scrollAmt, behavior: 'smooth' });
    } else {
      element.scrollBy({ left: scrollAmt, behavior: 'smooth' });
    }
  }

  checkScrollStateCollection() {
    if (!this.collectionCarouselElement) return;
    const element = this.collectionCarouselElement.nativeElement;
    const scrollLeft = Math.ceil(element.scrollLeft);
    const scrollWidth = element.scrollWidth;
    const clientWidth = element.clientWidth;
    const tolerance = 5;
    this.canScrollCollectionLeft = scrollLeft > tolerance;
    this.canScrollCollectionRight = (scrollLeft + clientWidth) < (scrollWidth - tolerance);
    this.cdr.detectChanges();
  }

  // ==========================================
  // LIGHTBOX IMMAGINI E UTILITY VARIE
  // ==========================================
  openImage(url: string) {
    this.selectedImage = url;
    document.body.style.overflow = 'hidden';
  }

  closeImage() {
    this.selectedImage = null;
    document.body.style.overflow = 'auto';
  }

  isStoreSite(site: any): boolean {
    if (!site || !site.url) return false;
    const url = site.url.toLowerCase();
    return url.includes('steampowered.com') || url.includes('playstation.com') ||
           url.includes('xbox.com') || url.includes('nintendo.com') ||
           url.includes('epicgames.com');
  }

  getStoreLogo(site: any): string {
    const url = site.url.toLowerCase();
    if (url.includes('steampowered')) return '/logos/steam.png';
    if (url.includes('playstation')) return '/logos/ps.png';
    if (url.includes('xbox')) return '/logos/xbox.png';
    if (url.includes('nintendo')) return '/logos/nin.png';
    if (url.includes('epicgames')) return '/logos/epic.png';
    return '/logos/default-store.png';
  }

  getStoreName(site: any): string {
    const url = site.url.toLowerCase();
    if (url.includes('steampowered')) return 'Steam';
    if (url.includes('playstation')) return 'PlayStation Store';
    if (url.includes('xbox')) return 'Xbox Store';
    if (url.includes('nintendo')) return 'Nintendo eShop';
    if (url.includes('epicgames')) return 'Epic Games Store';
    return 'Store';
  }

  getSafeVideoUrl(videoId: string): SafeResourceUrl {
    return this.sanitizer.bypassSecurityTrustResourceUrl(`https://www.youtube.com/embed/${videoId}`);
  }

  getScoreColor(score: number): string {
    if (!score) return 'text-secondary';
    if (score >= 75) return 'score-green';
    if (score >= 50) return 'score-yellow';
    return 'score-red';
  }
}

