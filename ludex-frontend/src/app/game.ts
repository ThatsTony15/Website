import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable , BehaviorSubject} from 'rxjs';


@Injectable({
  providedIn: 'root'
})
export class GameService {

  private apiUrl = 'http://localhost:8080/api/games/trending';

  private detailUrl = 'http://localhost:8080/api/games';
  private searchSubject = new BehaviorSubject<string>('');
  currentSearch = this.searchSubject.asObservable();

  constructor(private http: HttpClient) { }

    updateSearchTerm(term: string) {
    this.searchSubject.next(term);
  }
    searchGames(name: string): Observable<any> {

        return this.http.get(`http://localhost:8080/api/games/search?search=${name}`, { responseType: 'text' });
      }

  getTrendingGames(offset: number = 0): Observable<any> {
    return this.http.get(`${this.apiUrl}?offset=${offset}`);
  }


  getGameById(id: number): Observable<any> {
    return this.http.get(`${this.detailUrl}/${id}`);
  }

addToUserLibrary(payload: any) {

    return this.http.post('http://localhost:8080/api/library/add', payload, { responseType: 'text' });
  }

  getUserLibrary(userId: number) {
    return this.http.get<any[]>(`http://localhost:8080/api/library/user/${userId}`);
  }

  removeFromUserLibrary(userId: number, gameId: number) {
    return this.http.delete(`http://localhost:8080/api/library/remove/${userId}/${gameId}`, { responseType: 'text' });
  }


    addReview(reviewPayload: any): Observable<any> {
      return this.http.post('http://localhost:8080/api/reviews/add', reviewPayload, { responseType: 'text' });
    }

  getGameReviews(gameId: number): Observable<any[]> {
    return this.http.get<any[]>(`http://localhost:8080/api/reviews/game/${gameId}`);
  }
  deleteReview(reviewId: number): Observable<any> {
  return this.http.delete(`http://localhost:8080/api/reviews/delete/${reviewId}`, { responseType: 'text' });
}
getGames(searchQuery?: string, genres?: number[], sort?: string): Observable<any[]> {
    let params = new HttpParams();


    if (searchQuery) {
      params = params.set('search', searchQuery);
    }


    if (genres && genres.length > 0) {
      params = params.set('genres', genres.join(','));
    }


    if (sort) {
      params = params.set('sort', sort);
    }


    return this.http.get<any[]>(`http://localhost:8080/api/games/search`, { params });
  }
getPublicProfile(userId: number): Observable<any> {
    return this.http.get(`http://localhost:8080/api/users/${userId}/profile`);
  }

  getUserReviews(userId: number): Observable<any[]> {
    return this.http.get<any[]>(`http://localhost:8080/api/reviews/user/${userId}`);
  }

  followUser(followerId: number, followedId: number): Observable<any> {
    return this.http.post(`http://localhost:8080/api/users/${followerId}/follow/${followedId}`, {});
  }

  unfollowUser(followerId: number, followedId: number): Observable<any> {
    return this.http.delete(`http://localhost:8080/api/users/${followerId}/unfollow/${followedId}`);
  }

  checkIfFollowing(followerId: number, followedId: number): Observable<any> {
    return this.http.get(`http://localhost:8080/api/users/${followerId}/is-following/${followedId}`);
  }
}
