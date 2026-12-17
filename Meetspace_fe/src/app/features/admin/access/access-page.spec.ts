import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { provideHttpClient } from '@angular/common/http';
import { AdminAccessPage } from './access-page';

describe('AdminAccessPage', () => {
  let component: AdminAccessPage;
  let fixture: ComponentFixture<AdminAccessPage>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AdminAccessPage],
      providers: [
        provideRouter([]),
        provideHttpClient()
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(AdminAccessPage);
    component = fixture.componentInstance;
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
