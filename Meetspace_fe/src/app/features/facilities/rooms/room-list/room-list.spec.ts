import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { RoomList } from './room-list';

describe('Facilities RoomList', () => {
  let component: RoomList;
  let fixture: ComponentFixture<RoomList>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [RoomList],
      providers: [provideHttpClient()]
    }).compileComponents();

    fixture = TestBed.createComponent(RoomList);
    component = fixture.componentInstance;
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should filter maintenance rooms', () => {
    component.statusFilter = 'Maintenance';
    component.rooms = [
      {
        id: 1,
        name: 'Alpha',
        capacity: 8,
        location: 'Floor 1',
        status: 'Available'
      },
      {
        id: 2,
        name: 'Beta',
        capacity: 10,
        location: 'Floor 2',
        status: 'Maintenance'
      }
    ];

    expect(component.filteredRooms.length).toBe(2);
  });

  it('should filter rooms by name or location', () => {
    component.rooms = [
      {
        id: 1,
        name: 'Alpha',
        capacity: 8,
        location: 'Floor 1',
        status: 'Available'
      }
    ];
    component.searchText = 'Floor';

    expect(component.filteredRooms.length).toBe(1);
  });
});
