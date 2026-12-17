import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { Sidebar } from './sidebar';

describe('Sidebar', () => {
  let component: Sidebar;
  let fixture: ComponentFixture<Sidebar>;

  beforeEach(async () => {
    localStorage.clear();
    await TestBed.configureTestingModule({
      imports: [Sidebar],
      providers: [provideRouter([])]
    }).compileComponents();

    fixture = TestBed.createComponent(Sidebar);
    component = fixture.componentInstance;
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('keeps user creation available without separate roles or permissions links', () => {
    localStorage.setItem(
      'user',
      JSON.stringify({ roles: ['Administrator'] })
    );
    component.ngOnInit();

    expect(component.navigation.some((item) => item.label === 'Roles')).toBe(false);
    expect(component.navigation.some((item) => item.label === 'Permissions')).toBe(false);
    expect(
      component.navigation.some(
        (item) => item.label === 'Add Employee' && item.route === '/admin/users/new'
      )
    ).toBe(true);
  });
});
