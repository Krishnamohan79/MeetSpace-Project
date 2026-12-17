import { CommonModule } from '@angular/common';
import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../../../core/services/api.service';

type BookingStatus = 'Pending' | 'Confirmed' | 'Cancelled' | 'Completed';

interface AdminBooking {
  id: number;
  reference: string;
  title: string;
  employee_id: number;
  employee_name?: string;
  employee_email?: string;
  room_id: number;
  room_name: string;
  room_location?: string;
  room_capacity?: number;
  start_time: string;
  end_time: string;
  participants: number;
  status: BookingStatus;
  description?: string;
  created_at?: string;
  updated_at?: string;
  cancelled_at?: string | null;
  employee_department?: string;
}

interface BookingListResponse {
  success: boolean;
  count: number;
  data: AdminBooking[];
}

interface BookingDetailsResponse {
  success: boolean;
  data: AdminBooking;
}

interface BookingActionResponse {
  success: boolean;
  message: string;
  data: AdminBooking;
}

@Component({
  selector: 'app-admin-booking-list',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './booking-list.html',
  styleUrl: './booking-list.css'
})
export class BookingList implements OnInit {
  bookings: AdminBooking[] = [];
  details: AdminBooking | null = null;
  rescheduling: AdminBooking | null = null;

  searchText = '';
  statusFilter: '' | BookingStatus = '';
  employeeId: number | null = null;
  roomId: number | null = null;
  fromDate = '';
  toDate = '';

  rescheduleDate = '';
  rescheduleStartTime = '';
  rescheduleEndTime = '';
  rescheduleParticipants: number | null = 1;

  isLoading = false;
  isSaving = false;
  errorMessage = '';
  successMessage = '';

  readonly statusOptions: BookingStatus[] = [
    'Pending',
    'Confirmed',
    'Cancelled',
    'Completed'
  ];

  constructor(
    private api: ApiService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.loadBookings();
  }

  loadBookings(): void {
    this.isLoading = true;
    this.errorMessage = '';

    const params = new URLSearchParams();
    if (this.searchText.trim()) {
      params.set('search', this.searchText.trim());
    }
    if (this.statusFilter) {
      params.set('status', this.statusFilter);
    }
    if (this.employeeId) {
      params.set('employeeId', String(this.employeeId));
    }
    if (this.roomId) {
      params.set('roomId', String(this.roomId));
    }
    if (this.fromDate) {
      params.set('fromDate', this.fromDate);
    }
    if (this.toDate) {
      params.set('toDate', this.toDate);
    }

    const query = params.toString();
    this.api
      .get<BookingListResponse>(
        `/bookings/admin${query ? `?${query}` : ''}`
      )
      .subscribe({
        next: (response) => {
          this.bookings = response.data ?? [];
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

  clearFilters(): void {
    this.searchText = '';
    this.statusFilter = '';
    this.employeeId = null;
    this.roomId = null;
    this.fromDate = '';
    this.toDate = '';
    this.loadBookings();
  }

  viewDetails(booking: AdminBooking): void {
    this.errorMessage = '';
    this.successMessage = '';

    this.api
      .get<BookingDetailsResponse>(
        `/bookings/admin/${booking.id}`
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

  updateStatus(booking: AdminBooking, status: BookingStatus): void {
    if (booking.status === status) {
      return;
    }

    if (['Cancelled', 'Completed'].includes(booking.status)) {
      this.errorMessage =
        'Cancelled and Completed bookings cannot change status.';
      return;
    }

    this.isSaving = true;
    this.errorMessage = '';
    this.successMessage = '';

    this.api
      .patch<BookingActionResponse>(
        `/bookings/admin/${booking.id}/status`,
        { status }
      )
      .subscribe({
        next: (response) => {
          this.isSaving = false;
          this.successMessage =
            response.message || 'Booking status updated successfully.';
          this.loadBookings();
        },
        error: (error) => {
          this.isSaving = false;
          this.errorMessage =
            error.error?.message || 'Unable to update booking status.';
          this.cdr.markForCheck();
        }
      });
  }

  startReschedule(booking: AdminBooking): void {
    if (['Cancelled', 'Completed'].includes(booking.status)) {
      this.errorMessage =
        'Cancelled and Completed bookings cannot be rescheduled.';
      return;
    }

    this.details = null;
    this.rescheduling = booking;
    this.rescheduleDate = this.toDateOnly(booking.start_time);
    this.rescheduleStartTime = this.toTime(booking.start_time);
    this.rescheduleEndTime = this.toTime(booking.end_time);
    this.rescheduleParticipants = booking.participants;
    this.errorMessage = '';
    this.successMessage = '';
  }

  cancelReschedule(): void {
    this.rescheduling = null;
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

    if (
      !Number.isInteger(Number(this.rescheduleParticipants)) ||
      Number(this.rescheduleParticipants) < 1
    ) {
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
    this.successMessage = '';

    this.api
      .patch<BookingActionResponse>(
        `/bookings/admin/${this.rescheduling.id}/reschedule`,
        {
          date: this.rescheduleDate,
          startTime: this.rescheduleStartTime,
          endTime: this.rescheduleEndTime,
          participants: Number(this.rescheduleParticipants)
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
            error.error?.message || 'Unable to reschedule booking.';
          this.cdr.markForCheck();
        }
      });
  }

  cancelBooking(booking: AdminBooking): void {
    if (['Cancelled', 'Completed'].includes(booking.status)) {
      this.errorMessage =
        'Cancelled and Completed bookings cannot be cancelled.';
      return;
    }

    const confirmed = window.confirm(
      `Cancel booking ${booking.reference}? Booking history will be preserved.`
    );

    if (!confirmed) {
      return;
    }

    this.isSaving = true;
    this.errorMessage = '';
    this.successMessage = '';

    this.api
      .patch<BookingActionResponse>(
        `/bookings/admin/${booking.id}/cancel`,
        {}
      )
      .subscribe({
        next: (response) => {
          this.isSaving = false;
          this.details = null;
          this.successMessage =
            response.message || 'Booking cancelled successfully.';
          this.loadBookings();
        },
        error: (error) => {
          this.isSaving = false;
          this.errorMessage =
            error.error?.message || 'Unable to cancel booking.';
          this.cdr.markForCheck();
        }
      });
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

  canManage(booking: AdminBooking): boolean {
    return !['Cancelled', 'Completed'].includes(booking.status);
  }

  private toDateOnly(value: string): string {
    return value ? value.slice(0, 10) : '';
  }

  private toTime(value: string): string {
    const match = value.match(/(?:T|\s)?([01]\d|2[0-3]):([0-5]\d)/);
    return match ? `${match[1]}:${match[2]}` : '';
  }
}
