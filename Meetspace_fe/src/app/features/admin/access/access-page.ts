import { CommonModule } from '@angular/common';
import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ApiService } from '../../../core/services/api.service';

interface UserRow {
  id: number;
  employee_id: number;
  email: string;
  is_active: boolean;
  employee_name?: string;
  department?: string;
  roles?: string[];
}

interface AccessListResponse<T> {
  success: boolean;
  count: number;
  data: T[];
}

@Component({
  selector: 'app-admin-access-page',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './access-page.html',
  styleUrl: './access-page.css'
})
export class AdminAccessPage implements OnInit {
  readonly pageTitle = 'Users';
  users: UserRow[] = [];
  isLoading = false;
  errorMessage = '';
  successMessage = '';

  constructor(
    private api: ApiService,
    private cdr: ChangeDetectorRef
  ) {
    this.successMessage =
      typeof window !== 'undefined'
        ? window.history.state?.successMessage || ''
        : '';
  }

  ngOnInit(): void {
    this.load();
  }

  load(): void {
    this.isLoading = true;
    this.errorMessage = '';

    this.api
      .get<AccessListResponse<UserRow>>('/users')
      .subscribe({
        next: (response) => {
          this.users = response.data ?? [];
          this.isLoading = false;
          this.cdr.markForCheck();
        },
        error: (error) => {
          this.isLoading = false;
          this.errorMessage =
            error.error?.message || 'Unable to load users.';
          this.cdr.markForCheck();
        }
      });
  }
}
