import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ApiService } from '../../../core/services/api.service';

interface AdminDashboardData {
  totalEmployees: number;
  activeEmployees: number;
  totalRooms: number;
  totalBookings: number;
  upcomingMeetings: number;
  completedMeetings: number;
  cancelledMeetings: number;
}

interface DashboardResponse {
  success: boolean;
  data: AdminDashboardData;
}

@Component({
  selector: 'app-admin-dashboard',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.css'
})
export class Dashboard implements OnInit {
  dashboardData: AdminDashboardData | null = null;
  errorMessage = '';
  isLoading = true;

  constructor(
    private api: ApiService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.loadDashboard();
  }

  loadDashboard(): void {
    this.isLoading = true;
    this.errorMessage = '';
    this.api.get<DashboardResponse>('/dashboard/admin').subscribe({
      next: (response: DashboardResponse) => {
        this.dashboardData = response.data;
        this.isLoading = false;
        this.cdr.markForCheck();
      },
      error: (error) => {
        this.errorMessage =
          error.error?.message || 'Unable to load administrator dashboard.';
        this.isLoading = false;
        this.cdr.markForCheck();
      }
    });
  }

}
