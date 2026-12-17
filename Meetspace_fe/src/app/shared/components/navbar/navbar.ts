import { CommonModule } from '@angular/common';
import { Component, EventEmitter, OnInit, Output } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './navbar.html',
  styleUrl: './navbar.css'
})
export class Navbar implements OnInit {
  @Output() menuToggle = new EventEmitter<void>();

  name = '';
  role = '';

  constructor(
    private authService: AuthService,
    private router: Router
  ) {}

  ngOnInit(): void {
    const user = this.authService.getUser();
    const roles = Array.isArray(user?.roles) ? user.roles : [];

    this.name = user?.name || 'MeetSpace User';
    this.role =
      roles.find((item: string) =>
        ['Administrator', 'Employee', 'Facilities Manager'].includes(item)
      ) || 'User';
  }

  toggleMenu(): void {
    this.menuToggle.emit();
  }

  logout(): void {
    this.authService.logout();
    this.router.navigate(['/']);
  }
}
