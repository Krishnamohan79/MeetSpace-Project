import { TestBed } from '@angular/core/testing';
import { App } from './app';
import { routes } from './app.routes';

describe('App', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [App],
    })
      .compileComponents();
  });

  it('should create the app', () => {
    const fixture = TestBed.createComponent(App);
    const app = fixture.componentInstance;
    expect(app).toBeTruthy();
  });

  it('should render the router outlet', async () => {
    const fixture = TestBed.createComponent(App);
    await fixture.whenStable();
    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.querySelector('router-outlet')).toBeTruthy();
  });

  it('should protect all role dashboard routes', () => {
    const layoutRoute = routes.find((route) => !!route.children);
    const childRoutes = layoutRoute?.children ?? [];
    const employeeRoute = childRoutes.find(
      (route) => route.path === 'employee/dashboard'
    );
    const adminRoute = childRoutes.find(
      (route) => route.path === 'admin/dashboard'
    );
    const facilitiesRoute = childRoutes.find(
      (route) => route.path === 'facilities/dashboard'
    );

    expect(employeeRoute?.data?.['roles']).toEqual(['Employee']);
    expect(adminRoute?.data?.['roles']).toEqual(['Administrator']);
    expect(facilitiesRoute?.data?.['roles']).toEqual(['Facilities Manager']);
    expect(layoutRoute?.canActivate?.length).toBe(2);
    expect(employeeRoute?.canActivate?.length).toBe(1);
    expect(adminRoute?.canActivate?.length).toBe(1);
    expect(facilitiesRoute?.canActivate?.length).toBe(1);
  });
});
