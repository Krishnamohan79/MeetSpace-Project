import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ApiService } from '../../../core/services/api.service';

interface FacilitiesDashboardData {
  totalRooms: number;
  availableRooms: number;
  maintenanceRooms: number;
  upcomingMeetings: number;
  todayBookings: number;
  pendingBookings: number;
}

interface DashboardResponse {
  success: boolean;
  data: FacilitiesDashboardData;
}

@Component({
  selector: 'app-facilities-dashboard',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.css'
})
export class Dashboard implements OnInit {
  dashboardData: FacilitiesDashboardData | null = null;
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
    this.api.get<DashboardResponse>('/dashboard/facilities').subscribe({
      next: (response: DashboardResponse) => {
        this.dashboardData = response.data;
        this.isLoading = false;
        this.cdr.markForCheck();
      },
      error: (error) => {
        this.errorMessage =
          error.error?.message || 'Unable to load facilities dashboard.';
        this.isLoading = false;
        this.cdr.markForCheck();
      }
    });
  }

}
