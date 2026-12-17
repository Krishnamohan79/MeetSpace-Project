import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { AuthService } from './auth.service';

describe('AuthService', () => {
  let service: AuthService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient()]
    });
    service = TestBed.inject(AuthService);
    localStorage.clear();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should redirect Administrator to the administrator dashboard', () => {
    localStorage.setItem('user', JSON.stringify({
      roles: ['Administrator']
    }));

    expect(service.getRedirectPath()).toBe('/admin/dashboard');
  });

  it('should redirect Employee to the employee dashboard', () => {
    localStorage.setItem('user', JSON.stringify({
      roles: ['Employee']
    }));

    expect(service.getRedirectPath()).toBe('/employee/dashboard');
  });

  it('should redirect Facilities Manager to the facilities dashboard', () => {
    localStorage.setItem('user', JSON.stringify({
      roles: ['Facilities Manager']
    }));

    expect(service.getRedirectPath()).toBe('/facilities/dashboard');
  });
});
