
import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../../core/services/api.service';
import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-profile',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './profile.html',
  styleUrl: './profile.css'
})
export class Profile implements OnInit {

  profileData: any = null;

  errorMessage = '';
  successMessage = '';

  isLoading = true;
  isEditing = false;
  isSaving = false;

  editName = '';
  editEmail = '';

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

    this.api.get(`/employees/profile/${user.employeeId}`).subscribe({
      next: (response: any) => {
        this.profileData = response.data;
        this.isLoading = false;
        this.cdr.markForCheck();
      },
      error: (error) => {
        this.errorMessage =
          error.error?.message || 'Unable to load profile.';
        this.isLoading = false;
        this.cdr.markForCheck();
      }
    });
  }

  // Start editing profile
  startEditing() {
    this.editName = this.profileData.name;
    this.editEmail = this.profileData.email;

    this.isEditing = true;
    this.errorMessage = '';
    this.successMessage = '';
  }

  // Cancel editing
  cancelEditing() {
    this.isEditing = false;
    this.errorMessage = '';
  }

  // Save updated profile
  saveProfile() {
    const user = this.authService.getUser();

    if (!user?.employeeId) {
      this.errorMessage = 'Please login again.';
      return;
    }

    if (!this.editName.trim() || !this.editEmail.trim()) {
      this.errorMessage = 'Name and email are required.';
      return;
    }

    this.isSaving = true;
    this.errorMessage = '';
    this.successMessage = '';

    this.api.put(`/employees/profile/${user.employeeId}`, {
      name: this.editName.trim(),
      email: this.editEmail.trim()
    }).subscribe({
      next: (response: any) => {
        this.profileData = response.data;

        const storedUser = this.authService.getUser();

        localStorage.setItem('user', JSON.stringify({
          ...storedUser,
          name: response.data.name,
          email: response.data.email
        }));

        this.isSaving = false;
        this.isEditing = false;
        this.successMessage = 'Profile updated successfully.';

        this.cdr.markForCheck();
      },
      error: (error) => {
        this.isSaving = false;
        this.errorMessage =
          error.error?.message || 'Unable to update profile.';

        this.cdr.markForCheck();
      }
    });
  }
}
