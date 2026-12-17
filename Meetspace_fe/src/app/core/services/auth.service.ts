
import { Injectable } from '@angular/core';
import { ApiService } from './api.service';
import { tap } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class AuthService {

  constructor(private api: ApiService) {}

  // Login
  login(credentials: { email: string; password: string }) {
    return this.api.post('/auth/login', credentials).pipe(
      tap((response: any) => {
        if (response.success) {
          localStorage.setItem('token', response.data.token);

          localStorage.setItem(
            'user',
            JSON.stringify(response.data.user)
          );
            console.log(response)

        }
      })
    );
  }

  // Get stored token
  getToken() {
    return localStorage.getItem('token');
  }

  // Get logged-in user
  getUser() {
    const user = localStorage.getItem('user');

    return user ? JSON.parse(user) : null;
  }

  getRoles(): string[] {
    const user = this.getUser();
    return Array.isArray(user?.roles) ? user.roles : [];
  }

  hasRole(role: string): boolean {
    return this.getRoles().includes(role);
  }

  getRedirectPath(): string | null {
    const roles = this.getRoles();

    if (roles.includes('Administrator')) {
      return '/admin/dashboard';
    }

    if (roles.includes('Facilities Manager')) {
      return '/facilities/dashboard';
    }

    if (roles.includes('Employee')) {
      return '/employee/dashboard';
    }

    return null;
  }

  // Logout
  logout() {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
  }

  // Check login status
  isLoggedIn() {
    const token = this.getToken();

    if (!token) {
      return false;
    }

    try {
      const payloadPart = token.split('.')[1];
      if (!payloadPart) {
        return false;
      }

      const payload = JSON.parse(
        decodeURIComponent(
          atob(payloadPart)
            .split('')
            .map((character) => {
              return '%' + character.charCodeAt(0).toString(16).padStart(2, '0');
            })
            .join('')
        )
      );

      return typeof payload.exp !== 'number' || payload.exp * 1000 > Date.now();
    } catch {
      return false;
    }
  }
}
