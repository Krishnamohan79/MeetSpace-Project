
import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ApiService } from '../../../core/services/api.service';
import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.css'
})
export class Dashboard implements OnInit {

  dashboardData: any = null;
  errorMessage = '';
  isLoading = true;

  constructor(
    private api: ApiService,
    private authService: AuthService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit() {
    const user = this.authService.getUser();

    if (!user?.employeeId) {
      this.errorMessage = 'Employee information not found. Please login again.';
      this.isLoading = false;
      this.cdr.markForCheck();
      return;
    }

    this.api.get(`/employees/dashboard/${user.employeeId}`).subscribe({
      next: (response: any) => {
        this.dashboardData = response.data;
        this.isLoading = false;
        this.cdr.markForCheck();
      },
      error: (error) => {
        this.errorMessage =
          error.error?.message || 'Unable to load dashboard.';
        this.isLoading = false;
        this.cdr.markForCheck();
      }
    });
  }

}
