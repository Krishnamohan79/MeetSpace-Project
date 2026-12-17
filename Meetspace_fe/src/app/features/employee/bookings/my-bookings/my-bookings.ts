import { CommonModule } from '@angular/common';
import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../../../core/services/api.service';
import { AuthService } from '../../../../core/services/auth.service';

type BookingTab = 'Upcoming' | 'Completed' | 'Cancelled' | 'All';

interface Booking {
  id: number;
  reference: string;
  title: string;
  room_name?: string;
  roomName?: string;
  location?: string;
  start_time?: string;
  end_time?: string;
  startTime?: string;
  endTime?: string;
  participants: number;
  status: 'Pending' | 'Confirmed' | 'Completed' | 'Cancelled';
  capacity?: number;
  room_capacity?: number;
}

interface BookingListResponse {
  success: boolean;
  count: number;
  data: Booking[];
}

interface BookingDetailsResponse {
  success: boolean;
  data: Booking;
}

interface BookingActionResponse {
  success: boolean;
  message: string;
  data: Booking;
}

@Component({
  selector: 'app-my-bookings',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './my-bookings.html',
  styleUrl: './my-bookings.css'
})
export class MyBookings implements OnInit {
  tabs: BookingTab[] = ['Upcoming', 'Completed', 'Cancelled', 'All'];
  activeTab: BookingTab = 'Upcoming';
  bookings: Booking[] = [];
  details: Booking | null = null;
  rescheduling: Booking | null = null;

  rescheduleDate = '';
  rescheduleStartTime = '';
  rescheduleEndTime = '';
  rescheduleParticipants: number | null = 1;

  isLoading = false;
  isSaving = false;
  errorMessage = '';
  successMessage = '';

  private employeeId = 0;

  constructor(
    private api: ApiService,
    private authService: AuthService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    const user = this.authService.getUser();
    this.employeeId = Number(user?.employeeId);

    if (!Number.isInteger(this.employeeId) || this.employeeId <= 0) {
      this.errorMessage = 'Employee information was not found. Please login again.';
      return;
    }

    this.loadBookings();
  }

  selectTab(tab: BookingTab): void {
    if (this.activeTab === tab) {
      return;
    }

    this.activeTab = tab;
    this.details = null;
    this.rescheduling = null;
    this.successMessage = '';
    this.errorMessage = '';
    this.loadBookings();
  }

  loadBookings(): void {
    this.isLoading = true;
    this.errorMessage = '';

    const status =
      this.activeTab === 'Completed'
        ? 'Completed'
        : this.activeTab === 'Cancelled'
          ? 'Cancelled'
          : null;

    const query = status ? `?status=${status}` : '';

    this.api
      .get<BookingListResponse>(
        `/employees/${this.employeeId}/bookings${query}`
      )
      .subscribe({
        next: (response) => {
          const data = response.data ?? [];
          this.bookings =
            this.activeTab === 'Upcoming'
              ? data.filter((booking) =>
                  ['Pending', 'Confirmed'].includes(booking.status)
                )
              : data;
          this.isLoading = false;
          this.cdr.markForCheck();
        },
        error: (error) => {
          this.bookings = [];
          this.isLoading = false;
          this.errorMessage =
            error.error?.message || 'Unable to load bookings.';
          this.cdr.markForCheck();
        }
      });
  }

  viewDetails(booking: Booking): void {
    this.errorMessage = '';
    this.successMessage = '';

    this.api
      .get<BookingDetailsResponse>(
        `/employees/${this.employeeId}/bookings/${booking.id}`
      )
      .subscribe({
        next: (response) => {
          this.details = response.data;
          this.rescheduling = null;
          this.cdr.markForCheck();
        },
        error: (error) => {
          this.errorMessage =
            error.error?.message || 'Unable to load booking details.';
          this.cdr.markForCheck();
        }
      });
  }

  closeDetails(): void {
    this.details = null;
  }

  startReschedule(booking: Booking): void {
    const start = this.getStartTime(booking);
    const end = this.getEndTime(booking);
    const date = start ? start.slice(0, 10) : '';

    this.details = null;
    this.rescheduling = booking;
    this.rescheduleDate = date;
    this.rescheduleStartTime = start ? this.toTime(start) : '';
    this.rescheduleEndTime = end ? this.toTime(end) : '';
    this.rescheduleParticipants = Number(booking.participants) || 1;
    this.errorMessage = '';
    this.successMessage = '';
  }

  cancelReschedule(): void {
    this.rescheduling = null;
    this.errorMessage = '';
  }

  saveReschedule(): void {
    if (!this.rescheduling) {
      return;
    }

    if (
      !this.rescheduleDate ||
      !this.rescheduleStartTime ||
      !this.rescheduleEndTime
    ) {
      this.errorMessage = 'Date and both time fields are required.';
      return;
    }

    if (this.rescheduleEndTime <= this.rescheduleStartTime) {
      this.errorMessage = 'End time must be later than start time.';
      return;
    }

    const participantCount = Number(this.rescheduleParticipants);
    if (!Number.isInteger(participantCount) || participantCount < 1) {
      this.errorMessage = 'Participants must be at least 1.';
      return;
    }

    const today = new Date().toISOString().slice(0, 10);
    if (this.rescheduleDate < today) {
      this.errorMessage = 'Reschedule date cannot be in the past.';
      return;
    }

    this.isSaving = true;
    this.errorMessage = '';

    this.api
      .patch<BookingActionResponse>(
        `/employees/${this.employeeId}/bookings/${this.rescheduling.id}/reschedule`,
        {
          date: this.rescheduleDate,
          startTime: this.rescheduleStartTime,
          endTime: this.rescheduleEndTime,
          participants: participantCount
        }
      )
      .subscribe({
        next: (response) => {
          this.isSaving = false;
          this.rescheduling = null;
          this.successMessage =
            response.message || 'Booking rescheduled successfully.';
          this.loadBookings();
        },
        error: (error) => {
          this.isSaving = false;
          this.errorMessage =
            error.error?.message || 'Unable to reschedule the booking.';
          this.cdr.markForCheck();
        }
      });
  }

  cancelBooking(booking: Booking): void {
    const confirmed = window.confirm(
      `Cancel booking ${booking.reference}? This action cannot be undone.`
    );

    if (!confirmed) {
      return;
    }

    this.isSaving = true;
    this.errorMessage = '';
    this.successMessage = '';

    this.api
      .patch<BookingActionResponse>(
        `/employees/${this.employeeId}/bookings/${booking.id}/cancel`,
        {}
      )
      .subscribe({
        next: (response) => {
          this.isSaving = false;
          this.successMessage =
            response.message || 'Booking cancelled successfully.';
          this.details = null;
          this.loadBookings();
        },
        error: (error) => {
          this.isSaving = false;
          this.errorMessage =
            error.error?.message || 'Unable to cancel the booking.';
          this.cdr.markForCheck();
        }
      });
  }

  canManage(booking: Booking): boolean {
    return ['Pending', 'Confirmed'].includes(booking.status);
  }

  getRoomName(booking: Booking): string {
    return booking.room_name || booking.roomName || 'Meeting room';
  }

  getStartTime(booking: Booking): string {
    return booking.start_time || booking.startTime || '';
  }

  getEndTime(booking: Booking): string {
    return booking.end_time || booking.endTime || '';
  }

  formatDate(value: string): string {
    if (!value) {
      return '-';
    }

    const date = new Date(value);
    return Number.isNaN(date.getTime())
      ? value.slice(0, 10)
      : date.toLocaleDateString();
  }

  formatTime(value: string): string {
    if (!value) {
      return '-';
    }

    const time = this.toTime(value);
    if (!time) {
      return '-';
    }

    const [hours, minutes] = time.split(':').map(Number);
    const date = new Date();
    date.setHours(hours, minutes, 0, 0);
    return date.toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit'
    });
  }

  private toTime(value: string): string {
    const match = value.match(/(?:T|\s)?([01]\d|2[0-3]):([0-5]\d)/);
    return match ? `${match[1]}:${match[2]}` : '';
  }
}
