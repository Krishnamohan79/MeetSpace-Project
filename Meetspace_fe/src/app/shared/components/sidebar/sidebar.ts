import { CommonModule } from '@angular/common';
import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';

interface NavigationItem {
  label: string;
  route: string;
  enabled: boolean;
}

@Component({
  selector: 'app-sidebar',
  standalone: true,
  imports: [CommonModule, RouterLink, RouterLinkActive],
  templateUrl: './sidebar.html',
  styleUrl: './sidebar.css'
})
export class Sidebar implements OnInit {
  @Input() open = false;
  @Output() closed = new EventEmitter<void>();

  navigation: NavigationItem[] = [];

  constructor(private authService: AuthService) {}

  ngOnInit(): void {
    const roles = this.authService.getRoles();

    if (roles.includes('Employee')) {
      this.navigation = [
        { label: 'Dashboard', route: '/employee/dashboard', enabled: true },
        { label: 'Search & Book Rooms', route: '/employee/rooms', enabled: true },
        { label: 'My Bookings', route: '/employee/bookings', enabled: true },
        { label: 'Profile', route: '/employee/profile', enabled: true }
      ];
    } else if (roles.includes('Administrator')) {
      this.navigation = [
        { label: 'Dashboard', route: '/admin/dashboard', enabled: true },
        { label: 'Employees', route: '/admin/employees', enabled: true },
        { label: 'Rooms', route: '/admin/rooms', enabled: true },
        { label: 'Bookings', route: '/admin/bookings', enabled: true },
        { label: 'Users', route: '/admin/users', enabled: true },
        { label: 'Add Employee', route: '/admin/users/new', enabled: true }
      ];
    } else if (roles.includes('Facilities Manager')) {
      this.navigation = [
        { label: 'Dashboard', route: '/facilities/dashboard', enabled: true },
        { label: 'Rooms', route: '/facilities/rooms', enabled: true },
        { label: 'Room Maintenance', route: '/facilities/rooms', enabled: true },
        { label: 'Bookings', route: '/facilities/bookings', enabled: true }
      ];
    }
  }

  close(): void {
    this.closed.emit();
  }
}
