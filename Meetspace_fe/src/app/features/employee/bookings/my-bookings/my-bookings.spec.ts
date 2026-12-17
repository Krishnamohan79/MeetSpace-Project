import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { MyBookings } from './my-bookings';

describe('MyBookings', () => {
  let component: MyBookings;
  let fixture: ComponentFixture<MyBookings>;

  beforeEach(async () => {
    localStorage.clear();
    await TestBed.configureTestingModule({
      imports: [MyBookings],
      providers: [provideHttpClient()]
    }).compileComponents();

    fixture = TestBed.createComponent(MyBookings);
    component = fixture.componentInstance;
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should classify pending and confirmed bookings as manageable', () => {
    expect(component.canManage({
      id: 1,
      reference: 'MS-TEST',
      title: 'Test',
      participants: 2,
      status: 'Pending'
    })).toBe(true);

    expect(component.canManage({
      id: 2,
      reference: 'MS-TEST',
      title: 'Test',
      participants: 2,
      status: 'Cancelled'
    })).toBe(false);
  });
});
