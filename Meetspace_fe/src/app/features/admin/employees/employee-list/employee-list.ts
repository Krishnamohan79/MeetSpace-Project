import { CommonModule } from '@angular/common';
import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../../../core/services/api.service';
import { AuthService } from '../../../../core/services/auth.service';

interface Employee {
  id: number;
  name: string;
  email: string;
  department?: string | null;
  is_active: boolean;
  account_is_active?: boolean;
  user_id?: number;
  created_at?: string;
  updated_at?: string;
}

interface EmployeeListResponse {
  success: boolean;
  count: number;
  data: Employee[];
}

interface EmployeeDetailsResponse {
  success: boolean;
  data: Employee;
}

interface EmployeeActionResponse {
  success: boolean;
  message: string;
  data: Employee;
}

@Component({
  selector: 'app-admin-employee-list',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './employee-list.html',
  styleUrl: './employee-list.css'
})
export class EmployeeList implements OnInit {
  employees: Employee[] = [];
  details: Employee | null = null;
  editingEmployee: Employee | null = null;
  showForm = false;

  searchText = '';
  statusFilter: '' | 'active' | 'inactive' = '';

  formName = '';
  formEmail = '';
  formDepartment = '';
  formPassword = '';

  isLoading = false;
  isSaving = false;
  errorMessage = '';
  successMessage = '';

  currentEmployeeId = 0;

  constructor(
    private api: ApiService,
    private authService: AuthService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.currentEmployeeId =
      Number(this.authService.getUser()?.employeeId) || 0;
    this.loadEmployees();
  }

  loadEmployees(): void {
    this.isLoading = true;
    this.errorMessage = '';

    const params = new URLSearchParams();
    if (this.searchText.trim()) {
      params.set('search', this.searchText.trim());
    }
    if (this.statusFilter) {
      params.set('status', this.statusFilter);
    }

    const query = params.toString();
    this.api
      .get<EmployeeListResponse>(
        `/employees${query ? `?${query}` : ''}`
      )
      .subscribe({
        next: (response) => {
          this.employees = response.data ?? [];
          this.isLoading = false;
          this.cdr.markForCheck();
        },
        error: (error) => {
          this.employees = [];
          this.isLoading = false;
          this.errorMessage =
            error.error?.message || 'Unable to load employees.';
          this.cdr.markForCheck();
        }
      });
  }

  clearFilters(): void {
    this.searchText = '';
    this.statusFilter = '';
    this.loadEmployees();
  }

  viewDetails(employee: Employee): void {
    this.errorMessage = '';
    this.successMessage = '';

    this.api
      .get<EmployeeDetailsResponse>(
        `/employees/${employee.id}`
      )
      .subscribe({
        next: (response) => {
          this.details = response.data;
          this.editingEmployee = null;
          this.cdr.markForCheck();
        },
        error: (error) => {
          this.errorMessage =
            error.error?.message || 'Unable to load employee details.';
          this.cdr.markForCheck();
        }
      });
  }

  closeDetails(): void {
    this.details = null;
  }

  openAddForm(): void {
    this.editingEmployee = null;
    this.details = null;
    this.formName = '';
    this.formEmail = '';
    this.formDepartment = '';
    this.formPassword = '';
    this.showForm = true;
    this.errorMessage = '';
    this.successMessage = '';
  }

  openEditForm(employee: Employee): void {
    this.editingEmployee = employee;
    this.details = null;
    this.formName = employee.name;
    this.formEmail = employee.email;
    this.formDepartment = employee.department || '';
    this.formPassword = '';
    this.showForm = true;
    this.errorMessage = '';
    this.successMessage = '';
  }

  closeForm(): void {
    this.showForm = false;
    this.editingEmployee = null;
  }

  saveEmployee(): void {
    this.errorMessage = '';
    this.successMessage = '';

    const name = this.formName.trim();
    const email = this.formEmail.trim().toLowerCase();
    const department = this.formDepartment.trim();

    if (!name) {
      this.errorMessage = 'Employee name is required.';
      return;
    }

    if (!this.isValidEmail(email)) {
      this.errorMessage = 'Enter a valid email address.';
      return;
    }

    this.isSaving = true;

    if (this.editingEmployee) {
      this.api
        .put<EmployeeActionResponse>(
          `/employees/${this.editingEmployee.id}`,
          { name, email, department: department || null }
        )
        .subscribe({
          next: (response) => {
            this.isSaving = false;
            this.showForm = false;
            this.editingEmployee = null;
            this.successMessage =
              response.message || 'Employee updated successfully.';
            this.loadEmployees();
          },
          error: (error) => {
            this.isSaving = false;
            this.errorMessage =
              error.error?.message || 'Unable to update employee.';
            this.cdr.markForCheck();
          }
        });
      return;
    }

    if (this.formPassword.length < 8) {
      this.isSaving = false;
      this.errorMessage =
        'Password must be at least 8 characters.';
      return;
    }

    this.api
      .post<EmployeeActionResponse>('/employees', {
        name,
        email,
        password: this.formPassword,
        department: department || null
      })
      .subscribe({
        next: (response) => {
          this.isSaving = false;
          this.showForm = false;
          this.formPassword = '';
          this.successMessage =
            `${response.message || 'Employee created successfully.'} Employee ID: ${response.data?.id ?? '-'}.`;
          this.loadEmployees();
        },
        error: (error) => {
          this.isSaving = false;
          this.errorMessage =
            error.error?.message || 'Unable to create employee.';
          this.cdr.markForCheck();
        }
      });
  }

  deactivateEmployee(employee: Employee): void {
    if (employee.id === this.currentEmployeeId) {
      this.errorMessage =
        'You cannot deactivate your own Administrator account.';
      return;
    }

    if (!employee.is_active && !employee.account_is_active) {
      this.errorMessage = 'This employee is already inactive.';
      return;
    }

    const confirmed = window.confirm(
      `Deactivate ${employee.name}? Their login account will also be inactive.`
    );

    if (!confirmed) {
      return;
    }

    this.isSaving = true;
    this.errorMessage = '';
    this.successMessage = '';

    this.api
      .patch<EmployeeActionResponse>(
        `/employees/${employee.id}/deactivate`,
        {}
      )
      .subscribe({
        next: (response) => {
          this.isSaving = false;
          this.details = null;
          this.successMessage =
            response.message || 'Employee and login account deactivated.';
          this.loadEmployees();
        },
        error: (error) => {
          this.isSaving = false;
          this.errorMessage =
            error.error?.message || 'Unable to deactivate employee.';
          this.cdr.markForCheck();
        }
      });
  }

  isValidEmail(email: string): boolean {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  }
}
