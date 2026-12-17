import { CommonModule } from '@angular/common';
import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { FormsModule, NgForm } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { ApiService } from '../../../../core/services/api.service';

interface Permission {
  id: number;
  code: string;
  description?: string;
}

interface Role {
  id: number;
  name: string;
  permissions: Permission[];
}

interface RolesResponse {
  success: boolean;
  count: number;
  data: Role[];
}

interface CreateUserResponse {
  success: boolean;
  message: string;
}

@Component({
  selector: 'app-admin-create-user',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './create-user.html',
  styleUrl: './create-user.css'
})
export class AdminCreateUser implements OnInit {
  roles: Role[] = [];
  selectedRoleId: number | null = null;
  selectedPermissionIds: number[] = [];
  fullName = '';
  email = '';
  password = '';
  confirmPassword = '';
  isLoading = false;
  isSaving = false;
  errorMessage = '';

  constructor(
    private api: ApiService,
    private router: Router,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.loadRoles();
  }

  get selectedRole(): Role | undefined {
    return this.roles.find((role) => role.id === this.selectedRoleId);
  }

  loadRoles(): void {
    this.isLoading = true;
    this.errorMessage = '';
    this.api.get<RolesResponse>('/roles').subscribe({
      next: (response) => {
        this.roles = (response.data ?? []).filter((role) =>
          ['Employee', 'Facilities Manager'].includes(role.name)
        );
        this.isLoading = false;
        if (!this.roles.length) {
          this.errorMessage = 'No eligible roles are available.';
        }
        this.cdr.markForCheck();
      },
      error: (error) => {
        this.isLoading = false;
        this.errorMessage =
          error.error?.message || 'Unable to load roles and permissions.';
        this.cdr.markForCheck();
      }
    });
  }

  onRoleChange(roleId: number | null): void {
    this.selectedRoleId = roleId;
    this.selectedPermissionIds =
      this.selectedRole?.permissions.map((permission) => permission.id) ?? [];
    this.errorMessage = '';
  }

  togglePermission(permissionId: number, checked: boolean): void {
    this.selectedPermissionIds = checked
      ? [...new Set([...this.selectedPermissionIds, permissionId])]
      : this.selectedPermissionIds.filter((id) => id !== permissionId);
  }

  onPermissionChange(permissionId: number, event: Event): void {
    const target = event.target;
    if (target instanceof HTMLInputElement) {
      this.togglePermission(permissionId, target.checked);
    }
  }

  selectAllPermissions(): void {
    this.selectedPermissionIds =
      this.selectedRole?.permissions.map((permission) => permission.id) ?? [];
  }

  clearAllPermissions(): void {
    this.selectedPermissionIds = [];
  }

  createUser(form: NgForm): void {
    this.errorMessage = '';
    const normalizedEmail = this.email.trim().toLowerCase();

    if (form.invalid) {
      this.errorMessage = 'Complete all required fields correctly.';
      return;
    }
    if (this.password !== this.confirmPassword) {
      this.errorMessage = 'Passwords do not match.';
      return;
    }
    if (!this.selectedRole) {
      this.errorMessage = 'Select an eligible role.';
      return;
    }

    this.isSaving = true;
    this.api
      .post<CreateUserResponse>('/users/with-permissions', {
        name: this.fullName.trim(),
        email: normalizedEmail,
        password: this.password,
        roleId: this.selectedRole.id,
        permissionIds: this.selectedPermissionIds
      })
      .subscribe({
        next: (response) => {
          this.resetForm(form);
          this.isSaving = false;
          this.router.navigate(['/admin/users'], {
            state: {
              successMessage:
                response.message || 'User created successfully.'
            }
          });
        },
        error: (error) => {
          this.isSaving = false;
          this.errorMessage =
            error.error?.message || 'Unable to create the user.';
          this.cdr.markForCheck();
        }
      });
  }

  private resetForm(form: NgForm): void {
    form.resetForm();
    this.fullName = '';
    this.email = '';
    this.password = '';
    this.confirmPassword = '';
    this.selectedRoleId = null;
    this.selectedPermissionIds = [];
  }
}
