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

interface RoomResponse {
  success: boolean;
  message: string;
  data: MeetingRoom;
}

interface RoomDeleteResponse {
  success: boolean;
  message: string;
}

@Component({
  selector: 'app-admin-room-list',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './room-list.html',
  styleUrl: './room-list.css'
})
export class RoomList implements OnInit {
  rooms: MeetingRoom[] = [];
  searchText = '';
  statusFilter: '' | RoomStatus = '';
  editingRoom: MeetingRoom | null = null;
  showForm = false;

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

  applyStatusFilter(): void {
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

  openAddForm(): void {
    this.editingRoom = null;
    this.formName = '';
    this.formCapacity = null;
    this.formLocation = '';
    this.formStatus = 'Available';
    this.showForm = true;
    this.errorMessage = '';
    this.successMessage = '';
  }

  openEditForm(room: MeetingRoom): void {
    this.editingRoom = room;
    this.formName = room.name;
    this.formCapacity = room.capacity;
    this.formLocation = room.location;
    this.formStatus = room.status;
    this.showForm = true;
    this.errorMessage = '';
    this.successMessage = '';
  }

  closeForm(): void {
    this.showForm = false;
    this.editingRoom = null;
  }

  saveRoom(): void {
    this.errorMessage = '';
    this.successMessage = '';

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

    const body = {
      name,
      capacity,
      location,
      status: this.formStatus
    };

    this.isSaving = true;

    if (this.editingRoom) {
      this.api
        .put<RoomResponse>(`/rooms/${this.editingRoom.id}`, body)
        .subscribe({
          next: (response) => {
            this.isSaving = false;
            this.showForm = false;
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
    } else {
      this.api.post<RoomResponse>('/rooms', body).subscribe({
        next: (response) => {
          this.isSaving = false;
          this.showForm = false;
          this.successMessage =
            response.message || 'Room created successfully.';
          this.loadRooms();
        },
        error: (error) => {
          this.isSaving = false;
          this.errorMessage =
            error.error?.message || 'Unable to create room.';
          this.cdr.markForCheck();
        }
      });
    }
  }

  changeStatus(room: MeetingRoom, status: RoomStatus): void {
    if (room.status === status) {
      return;
    }

    this.isSaving = true;
    this.errorMessage = '';

    this.api
      .put<RoomResponse>(`/rooms/${room.id}`, {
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

  deleteRoom(room: MeetingRoom): void {
    const confirmed = window.confirm(
      `Delete room "${room.name}"? Rooms with booking history cannot be deleted.`
    );

    if (!confirmed) {
      return;
    }

    this.isSaving = true;
    this.errorMessage = '';
    this.successMessage = '';

    this.api
      .delete<RoomDeleteResponse>(`/rooms/${room.id}`)
      .subscribe({
        next: (response) => {
          this.isSaving = false;
          this.successMessage =
            response.message || 'Room deleted successfully.';
          this.loadRooms();
        },
        error: (error) => {
          this.isSaving = false;
          this.errorMessage =
            error.error?.message ||
            'Unable to delete room. Rooms with booking history are protected.';
          this.cdr.markForCheck();
        }
      });
  }
}
