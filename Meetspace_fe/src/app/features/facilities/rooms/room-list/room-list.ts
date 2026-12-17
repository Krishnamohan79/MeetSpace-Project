import { CommonModule } from '@angular/common';
import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../../../core/services/api.service';

type RoomStatus = 'Available' | 'Maintenance';

interface MeetingRoom {
  id: number;
  name: string;
  capacity: number;
  location: string;
  status: RoomStatus;
  created_at?: string;
}

interface RoomListResponse {
  success: boolean;
  count: number;
  data: MeetingRoom[];
}

interface RoomDetailsResponse {
  success: boolean;
  data: MeetingRoom;
}

interface RoomActionResponse {
  success: boolean;
  message: string;
  data: MeetingRoom;
}

@Component({
  selector: 'app-facilities-room-list',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './room-list.html',
  styleUrl: './room-list.css'
})
export class RoomList implements OnInit {
  rooms: MeetingRoom[] = [];
  details: MeetingRoom | null = null;
  searchText = '';
  statusFilter: '' | RoomStatus = '';
  isMaintenanceView = false;
  editingRoom: MeetingRoom | null = null;

  formName = '';
  formCapacity: number | null = null;
  formLocation = '';
  formStatus: RoomStatus = 'Available';

  isLoading = false;
  isSaving = false;
  errorMessage = '';
  successMessage = '';

  constructor(
    private api: ApiService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.loadRooms();
  }

  loadRooms(): void {
    this.isLoading = true;
    this.errorMessage = '';

    const status = this.statusFilter
      ? `?status=${encodeURIComponent(this.statusFilter)}`
      : '';

    this.api.get<RoomListResponse>(`/rooms${status}`).subscribe({
      next: (response) => {
        this.rooms = response.data ?? [];
        this.isLoading = false;
        this.cdr.markForCheck();
      },
      error: (error) => {
        this.rooms = [];
        this.isLoading = false;
        this.errorMessage =
          error.error?.message || 'Unable to load rooms.';
        this.cdr.markForCheck();
      }
    });
  }

  applyStatusFilter(status: '' | RoomStatus): void {
    this.statusFilter = status;
    this.isMaintenanceView = status === 'Maintenance';
    this.loadRooms();
  }

  clearMaintenanceView(): void {
    this.statusFilter = '';
    this.isMaintenanceView = false;
    this.loadRooms();
  }

  get filteredRooms(): MeetingRoom[] {
    const search = this.searchText.trim().toLowerCase();
    if (!search) {
      return this.rooms;
    }

    return this.rooms.filter((room) =>
      room.name.toLowerCase().includes(search) ||
      room.location.toLowerCase().includes(search)
    );
  }

  viewDetails(room: MeetingRoom): void {
    this.errorMessage = '';
    this.successMessage = '';

    this.api
      .get<RoomDetailsResponse>(`/rooms/${room.id}`)
      .subscribe({
        next: (response) => {
          this.details = response.data;
          this.editingRoom = null;
          this.cdr.markForCheck();
        },
        error: (error) => {
          this.errorMessage =
            error.error?.message || 'Unable to load room details.';
          this.cdr.markForCheck();
        }
      });
  }

  closeDetails(): void {
    this.details = null;
  }

  openEditForm(room: MeetingRoom): void {
    this.details = null;
    this.editingRoom = room;
    this.formName = room.name;
    this.formCapacity = room.capacity;
    this.formLocation = room.location;
    this.formStatus = room.status;
    this.errorMessage = '';
    this.successMessage = '';
  }

  closeEditForm(): void {
    this.editingRoom = null;
  }

  saveRoom(): void {
    if (!this.editingRoom) {
      return;
    }

    const name = this.formName.trim();
    const location = this.formLocation.trim();
    const capacity = Number(this.formCapacity);

    if (!name || !location) {
      this.errorMessage = 'Room name and location are required.';
      return;
    }

    if (!Number.isInteger(capacity) || capacity < 1) {
      this.errorMessage = 'Capacity must be a positive whole number.';
      return;
    }

    this.isSaving = true;
    this.errorMessage = '';
    this.successMessage = '';

    this.api
      .put<RoomActionResponse>(`/rooms/${this.editingRoom.id}`, {
        name,
        capacity,
        location,
        status: this.formStatus
      })
      .subscribe({
        next: (response) => {
          this.isSaving = false;
          this.editingRoom = null;
          this.successMessage =
            response.message || 'Room updated successfully.';
          this.loadRooms();
        },
        error: (error) => {
          this.isSaving = false;
          this.errorMessage =
            error.error?.message || 'Unable to update room.';
          this.cdr.markForCheck();
        }
      });
  }

  changeStatus(room: MeetingRoom, status: RoomStatus): void {
    if (room.status === status) {
      return;
    }

    const confirmed = window.confirm(
      `Change ${room.name} to ${status}?`
    );

    if (!confirmed) {
      return;
    }

    this.isSaving = true;
    this.errorMessage = '';
    this.successMessage = '';

    this.api
      .put<RoomActionResponse>(`/rooms/${room.id}`, {
        name: room.name,
        capacity: room.capacity,
        location: room.location,
        status
      })
      .subscribe({
        next: (response) => {
          this.isSaving = false;
          this.successMessage =
            response.message || 'Room status updated successfully.';
          this.loadRooms();
        },
        error: (error) => {
          this.isSaving = false;
          this.errorMessage =
            error.error?.message || 'Unable to update room status.';
          this.cdr.markForCheck();
        }
      });
  }
}
