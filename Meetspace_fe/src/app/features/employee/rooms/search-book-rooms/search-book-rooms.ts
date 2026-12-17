import { CommonModule } from '@angular/common';
import { ChangeDetectorRef, Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../../../core/services/api.service';
import { AuthService } from '../../../../core/services/auth.service';

interface AvailableRoom {
  id: number;
  name: string;
  capacity: number;
  location: string;
  status: string;
}

interface RoomSearchResponse {
  success: boolean;
  count: number;
  data: AvailableRoom[];
}

interface BookingResponse {
  success: boolean;
  message: string;
  data: unknown;
}

@Component({
  selector: 'app-search-book-rooms',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './search-book-rooms.html',
  styleUrl: './search-book-rooms.css'
})
export class SearchBookRooms {
  date = new Date().toISOString().slice(0, 10);
  startTime = '09:00';
  endTime = '10:00';
  participants: number | null = 1;

  rooms: AvailableRoom[] = [];
  selectedRoom: AvailableRoom | null = null;
  meetingTitle = '';

  isSearching = false;
  isBooking = false;
  hasSearched = false;
  errorMessage = '';
  successMessage = '';

  constructor(
    private api: ApiService,
    private authService: AuthService,
    private cdr: ChangeDetectorRef
  ) {}

  searchRooms(): void {
    this.errorMessage = '';
    this.successMessage = '';
    this.selectedRoom = null;
    this.hasSearched = true;

    if (!this.isSearchValid()) {
      return;
    }

    this.isSearching = true;
    const participants = Number(this.participants);
    const query = new URLSearchParams({
      date: this.date,
      startTime: this.startTime,
      endTime: this.endTime,
      participants: String(participants)
    }).toString();

    this.api.get<RoomSearchResponse>(`/employees/rooms/available?${query}`).subscribe({
      next: (response) => {
        this.rooms = response.data ?? [];
        this.isSearching = false;
        this.cdr.markForCheck();
      },
      error: (error) => {
        this.rooms = [];
        this.isSearching = false;
        this.errorMessage =
          error.error?.message || 'Unable to search available rooms.';
        this.cdr.markForCheck();
      }
    });
  }

  selectRoom(room: AvailableRoom): void {
    this.selectedRoom = room;
    this.meetingTitle = '';
    this.errorMessage = '';
    this.successMessage = '';
  }

  cancelSelection(): void {
    this.selectedRoom = null;
    this.meetingTitle = '';
    this.errorMessage = '';
  }

  bookRoom(): void {
    this.errorMessage = '';
    this.successMessage = '';

    if (!this.selectedRoom) {
      this.errorMessage = 'Please select an available room.';
      return;
    }

    if (!this.meetingTitle.trim()) {
      this.errorMessage = 'Meeting title is required.';
      return;
    }

    if (!this.isSearchValid()) {
      return;
    }

    const participants = Number(this.participants);
    if (participants > this.selectedRoom.capacity) {
      this.errorMessage =
        `This room supports up to ${this.selectedRoom.capacity} participants.`;
      return;
    }

    const user = this.authService.getUser();
    if (!Number.isInteger(user?.employeeId) || user.employeeId <= 0) {
      this.errorMessage = 'Employee information was not found. Please login again.';
      return;
    }

    this.isBooking = true;
    this.api.post<BookingResponse>(
      `/employees/${user.employeeId}/bookings`,
      {
        roomId: this.selectedRoom.id,
        title: this.meetingTitle.trim(),
        date: this.date,
        startTime: this.startTime,
        endTime: this.endTime,
        participants
      }
    ).subscribe({
      next: (response) => {
        this.isBooking = false;
        this.successMessage =
          response.message || 'Booking created successfully.';
        this.selectedRoom = null;
        this.meetingTitle = '';
        this.searchRooms();
      },
      error: (error) => {
        this.isBooking = false;
        this.errorMessage =
          error.error?.message || 'Unable to create the booking.';
        this.cdr.markForCheck();
      }
    });
  }

  private isSearchValid(): boolean {
    if (!this.date) {
      this.errorMessage = 'Please select a meeting date.';
      return false;
    }

    const today = new Date().toISOString().slice(0, 10);
    if (this.date < today) {
      this.errorMessage = 'Meeting date cannot be in the past.';
      return false;
    }

    if (!this.startTime || !this.endTime) {
      this.errorMessage = 'Please select both start and end times.';
      return false;
    }

    if (this.endTime <= this.startTime) {
      this.errorMessage = 'End time must be later than start time.';
      return false;
    }

    if (
      !Number.isInteger(Number(this.participants)) ||
      Number(this.participants) < 1
    ) {
      this.errorMessage = 'Participants must be at least 1.';
      return false;
    }

    return true;
  }
}
