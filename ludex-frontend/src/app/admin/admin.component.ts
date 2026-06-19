import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { AuthService } from '../auth.service';

@Component({
  selector: 'app-admin',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './admin.component.html'
})
export class AdminComponent implements OnInit {
  stats: any = {};
  users: any[] = [];

  constructor(
    private http: HttpClient,
    private authService: AuthService,
    private router: Router
  ) {}

ngOnInit() {
    console.log('🚀 AdminComponent caricato!');

    const userString = localStorage.getItem('currentUser');
    console.log('📦 Cosa c\'è nel localStorage?', userString);

    if (userString) {
      const user = JSON.parse(userString);
      console.log('🕵️‍♂️ Utente decodificato:', user);
      console.log('🏷️ Ruolo esatto:', user.role);

      if (user && user.role && user.role.trim().toUpperCase() === 'ADMIN') {
        console.log('✅ Accesso consentito! Provo a caricare i dati...');
        this.loadData();
        return;
      }
    }
    console.log('❌ ACCESSO NEGATO! Ma non ti caccio per farti leggere l\'errore.');

  }

  loadData() {

    this.http.get('http://localhost:8080/api/admin/stats').subscribe(data => this.stats = data);
    this.http.get<any[]>('http://localhost:8080/api/users').subscribe(data => this.users = data);
  }

  deleteUser(id: number, username: string) {
    if (confirm(`Sei SICURO di voler eliminare per sempre l'utente ${username} e tutti i suoi dati?`)) {
      this.http.delete(`http://localhost:8080/api/admin/users/${id}`, { responseType: 'text' }).subscribe({
        next: () => {
          alert('Utente eliminato con successo!');
          this.loadData();
        },
        error: (err) => alert('Errore durante l\'eliminazione')
      });
    }
  }
toggleLimit(id: number) {
    this.http.put(`http://localhost:8080/api/admin/users/${id}/limit`, {}, { responseType: 'text' }).subscribe({
      next: (msg) => {
        alert(msg);
        this.loadData();
      },
      error: (err) => alert('Errore durante la modifica dello stato')
    });
  }
}
