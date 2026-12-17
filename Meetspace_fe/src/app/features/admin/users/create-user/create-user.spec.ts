import { Component } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import {
  HttpTestingController,
  provideHttpClientTesting
} from '@angular/common/http/testing';
import { NgForm } from '@angular/forms';
import { provideRouter } from '@angular/router';
import { AdminCreateUser } from './create-user';

@Component({ standalone: true, template: '' })
class UsersPageStub {}

describe('AdminCreateUser', () => {
  let fixture: ComponentFixture<AdminCreateUser>;
  let component: AdminCreateUser;
  let http: HttpTestingController;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AdminCreateUser],
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        provideRouter([{ path: 'admin/users', component: UsersPageStub }])
      ]
    }).compileComponents();

    http = TestBed.inject(HttpTestingController);
    fixture = TestBed.createComponent(AdminCreateUser);
    component = fixture.componentInstance;
    fixture.detectChanges();

    http.expectOne('http://localhost:3000/api/roles').flush({
      success: true,
      count: 3,
      data: [
        { id: 1, name: 'Administrator', permissions: [] },
        {
          id: 2,
          name: 'Employee',
          permissions: [{ id: 10, code: 'BOOKING_CREATE' }]
        },
        {
          id: 3,
          name: 'Facilities Manager',
          permissions: [{ id: 20, code: 'ROOM_UPDATE' }]
        }
      ]
    });
  });

  afterEach(() => http.verify());

  it('only offers Employee and Facilities Manager and loads their permission selections', () => {
    expect(component.roles.map((role) => role.name)).toEqual([
      'Employee',
      'Facilities Manager'
    ]);

    component.onRoleChange(3);

    expect(component.selectedPermissionIds).toEqual([20]);
  });

  it('allows clearing role permissions', () => {
    component.onRoleChange(2);
    component.clearAllPermissions();

    expect(component.selectedPermissionIds).toEqual([]);
  });

  it('submits the selected role permissions and clears the form on success', () => {
    component.fullName = 'New Employee';
    component.email = 'new.employee@example.com';
    component.password = 'test-only-password';
    component.confirmPassword = 'test-only-password';
    component.onRoleChange(2);
    const form = {
      invalid: false,
      resetForm: () => undefined
    } as NgForm;

    component.createUser(form);
    const request = http.expectOne(
      'http://localhost:3000/api/users/with-permissions'
    );

    expect(request.request.method).toBe('POST');
    expect(request.request.body).toEqual({
      name: 'New Employee',
      email: 'new.employee@example.com',
      password: 'test-only-password',
      roleId: 2,
      permissionIds: [10]
    });

    request.flush({ success: true, message: 'User created successfully' });

    expect(component.fullName).toBe('');
    expect(component.email).toBe('');
    expect(component.selectedRoleId).toBeNull();
    expect(component.selectedPermissionIds).toEqual([]);
  });
});
