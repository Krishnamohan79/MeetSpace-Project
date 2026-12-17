import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { EmployeeList } from './employee-list';

describe('Admin EmployeeList', () => {
  let component: EmployeeList;
  let fixture: ComponentFixture<EmployeeList>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [EmployeeList],
      providers: [provideHttpClient()]
    }).compileComponents();

    fixture = TestBed.createComponent(EmployeeList);
    component = fixture.componentInstance;
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should validate employee email addresses', () => {
    expect(component.isValidEmail('employee@meetspace.local')).toBe(true);
    expect(component.isValidEmail('invalid-email')).toBe(false);
  });

  it('should prevent Administrator self-deactivation', () => {
    component.currentEmployeeId = 7;

    component.deactivateEmployee({
      id: 7,
      name: 'Administrator',
      email: 'admin@meetspace.local',
      is_active: true
    });

    expect(component.errorMessage).toContain('own Administrator account');
  });
});
