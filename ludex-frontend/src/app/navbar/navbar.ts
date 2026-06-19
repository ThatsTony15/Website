import { Component, ElementRef, HostListener, OnInit, OnDestroy, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { GameService } from '../game';
import { AuthService } from '../auth.service';
import { Subject, Subscription } from 'rxjs';
import { debounceTime, distinctUntilChanged } from 'rxjs/operators';
import { HttpClient } from '@angular/common/http';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [CommonModule, RouterModule, FormsModule],
  templateUrl: './navbar.html',
  styleUrl: './navbar.css',
})
export class Navbar implements OnInit, OnDestroy {
  searchQuery: string = '';
  searchResults: any[] = [];
  showDropdown = false;
  isLoading = false;
    showNotifications: boolean = false;
    userSearchQuery: string = '';
    userSearchResults: any[] = [];
    notifications: any[] = [];

  private searchSubject = new Subject<string>();
  private searchSubscription!: Subscription;

  showAuthModal = false;
  isLoginMode = true;
  authData = { username: '', email: '', password: '', confirmPassword: '' };
  passwordMismatch = false;
  currentUser: any = null;
  showUserDropdown = false;

  showToast = false;
  toastMessage = '';
  isToastError = false;

  constructor(
    private gameService: GameService,
    private authService: AuthService,
    private router: Router,
    private eRef: ElementRef,
    private cdr: ChangeDetectorRef,
    private http: HttpClient
  ) {}

  showNotification(message: string, isError: boolean = false) {
    this.toastMessage = message;
    this.isToastError = isError;
    this.showToast = true;
    setTimeout(() => {
      this.showToast = false;
      this.cdr.detectChanges();
    }, 3000);
  }

  ngOnInit() {
    this.authService.currentUser$.subscribe(user => {
      this.currentUser = user;
    });

    this.gameService.currentSearch.subscribe(term => {
      this.searchQuery = term;
    });

    this.searchSubscription = this.searchSubject.pipe(
      debounceTime(500),
      distinctUntilChanged()
    ).subscribe(term => {
      this.executeSearch(term);
    });
  }

  ngOnDestroy() {
    if (this.searchSubscription) {
      this.searchSubscription.unsubscribe();
    }
  }

  onSearchInput(term: string) {
    if (this.router.url === '/' || this.router.url === '/home') {
      this.gameService.updateSearchTerm(term);
      this.showDropdown = false;
    } else {
      if (term.trim().length > 0) {
        this.searchSubject.next(term);
      } else {
        this.showDropdown = false;
      }
    }
  }

  private executeSearch(term: string) {
    if (!term || term.trim().length < 2) {
      this.searchResults = [];
      this.showDropdown = false;
      this.isLoading = false;
      this.cdr.detectChanges();
      return;
    }

    this.isLoading = true;
    this.showDropdown = true;
    this.cdr.detectChanges();

    this.gameService.searchGames(term).subscribe({
      next: (response: any) => {
        let res = typeof response === 'string' ? JSON.parse(response) : response;
        if (res && res.length > 0) {
          res = res.filter((g: any) => {
            const isValidCategory = g.category === 0 || g.category === 8 || g.category === 9 || g.category === undefined;
            const nameLower = g.name ? g.name.toLowerCase() : '';
            const isSpecialEdition = nameLower.includes('edition') || nameLower.includes('season pass') || nameLower.includes('deluxe') || nameLower.includes('ultimate') || nameLower.includes('gold') || nameLower.includes('bundle') || nameLower.includes('pack');
            return isValidCategory && !isSpecialEdition;
          });
        }
        this.searchResults = res || [];
        this.isLoading = false;
        this.cdr.detectChanges();
      },
      error: (err: any) => {
        console.error('Errore ricerca:', err);
        this.isLoading = false;
        this.cdr.detectChanges();
      }
    });
  }

  goToGame(gameId: number) {
    this.router.navigate(['/game', gameId]);
    this.showDropdown = false;
    this.searchQuery = '';
    this.searchResults = [];
  }

  @HostListener('document:click', ['$event'])
  clickout(event: Event) {
    if (!this.eRef.nativeElement.contains(event.target)) {
      this.showDropdown = false;
      this.showUserDropdown = false;
    }
  }

  openAuthModal() {
    this.showAuthModal = true;
    this.isLoginMode = true;
    this.authData = { username: '', email: '', password: '', confirmPassword: '' };
    this.passwordMismatch = false;
  }

  closeAuthModal() {
    this.showAuthModal = false;
  }

  toggleAuthMode() {
    this.isLoginMode = !this.isLoginMode;
    this.passwordMismatch = false;
  }

  toggleUserDropdown() {
    this.showUserDropdown = !this.showUserDropdown;
  }

  submitAuth() {
    this.passwordMismatch = false;

    if (this.isLoginMode) {
      const loginPayload = {
        username: this.authData.username,
        password: this.authData.password
      };

      this.authService.login(loginPayload).subscribe({
        next: (user) => {
          if (user) {
            this.showNotification('Benvenuto ' + user.username + '! 🎮');
            this.closeAuthModal();
          } else {
            this.showNotification('Credenziali errate! Riprova.', true);
          }
        },
        error: (err) => {
          console.error('Errore login', err);
          alert('Errore di connessione al server.');
        }
      });

    } else {
      if (this.authData.password !== this.authData.confirmPassword) {
        this.passwordMismatch = true;
        return;
      }

      const newUser = {
        username: this.authData.username,
        email: this.authData.email,
        password: this.authData.password,
        role: 'USER'
      };

      this.authService.register(newUser).subscribe({
        next: (response) => {
          this.showNotification('Registrazione completata! Ora puoi fare il login.');
          this.isLoginMode = true;
          this.authData.password = '';
          this.authData.confirmPassword = '';
        },
        error: (err) => {
          this.showNotification('Errore: username o mail già in uso!', true);
          alert('Si è verificato un errore. L\'username o la mail potrebbero essere già in uso!');
        }
      });
    }
  }

  logout() {
    this.authService.logout();
    this.showUserDropdown = false;
    this.showNotification('Logout effettuato. A presto! 👋');
  }
  searchUsers() {
    if (this.userSearchQuery.trim().length >= 2) {
      this.http.get<any[]>(`http://localhost:8080/api/users/search?q=${this.userSearchQuery}`).subscribe({
        next: (data) => {
          this.userSearchResults = data;
        },
        error: (err) => {
          console.error('Errore ricerca utenti', err);
        }
      });
    } else {
      this.userSearchResults = [];
    }
  }
  clearUserSearch() {
    this.userSearchQuery = '';
    this.userSearchResults = [];
  }
toggleNotifications() {
    this.showNotifications = !this.showNotifications;
    this.showUserDropdown = false;

    if (this.showNotifications && this.currentUser) {
      this.http.get<any[]>(`http://localhost:8080/api/users/${this.currentUser.id}/feed`).subscribe({
        next: (data) => this.notifications = data,
        error: (err) => console.error('Errore feed', err)
      });
    }
  }
}
