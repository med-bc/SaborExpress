import { Injectable, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, tap } from 'rxjs';
import { AppUser } from '../models/api.models';
import { environment } from '../../environments/environment';

export interface RegisterPayload {
  name: string;
  email: string;
  phone: string;
  address?: string;
  district?: string;
  password: string;
}

@Injectable({
  providedIn: 'root',
})
export class AuthService {
  private http = inject(HttpClient);
  private readonly apiUrl = '${environment.apiUrl}/auth';
  private readonly storageKey = 'sabor-session-user';

  currentUser = signal<AppUser | null>(this.loadStoredUser());

  login(email: string, password: string): Observable<AppUser> {
    return this.http
      .post<AppUser>(`${this.apiUrl}/login`, { email, password })
      .pipe(tap((user) => this.setSession(user)));
  }

  register(payload: RegisterPayload): Observable<AppUser> {
    return this.http
      .post<AppUser>(`${this.apiUrl}/register`, payload)
      .pipe(tap((user) => this.setSession(user)));
  }

  logout(): void {
    localStorage.removeItem(this.storageKey);
    this.currentUser.set(null);
  }

  private setSession(user: AppUser): void {
    localStorage.setItem(this.storageKey, JSON.stringify(user));
    this.currentUser.set(user);
  }

  private loadStoredUser(): AppUser | null {
    const raw = localStorage.getItem(this.storageKey);
    return raw ? (JSON.parse(raw) as AppUser) : null;
  }
}
