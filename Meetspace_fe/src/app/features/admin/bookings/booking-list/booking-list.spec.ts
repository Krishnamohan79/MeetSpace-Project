import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { BookingList } from './booking-list';

describe('Admin BookingList', () => {
  let component: BookingList;
  let fixture: ComponentFixture<BookingList>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [BookingList],
      providers: [provideHttpClient()]
    }).compileComponents();

    fixture = TestBed.createComponent(BookingList);
    component = fixture.componentInstance;
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should prevent management of terminal bookings', () => {
    expect(component.canManage({
      id: 1,
      reference: 'MS-TEST',
      title: 'Test',
      employee_id: 1,
      room_id: 1,
      room_name: 'Test Room',
      start_time: '2026-12-20T10:00:00Z',
      end_time: '2026-12-20T11:00:00Z',
      participants: 2,
      status: 'Cancelled'
    })).toBe(false);

    expect(component.canManage({
      id: 2,
      reference: 'MS-TEST',
      title: 'Test',
      employee_id: 1,
      room_id: 1,
      room_name: 'Test Room',
      start_time: '2026-12-20T10:00:00Z',
      end_time: '2026-12-20T11:00:00Z',
      participants: 2,
      status: 'Confirmed'
    })).toBe(true);
  });
});
