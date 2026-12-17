import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { RoomList } from './room-list';

describe('Admin RoomList', () => {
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

  it('should filter rooms by name and location', () => {
    component.rooms = [
      {
        id: 1,
        name: 'Alpha Room',
        capacity: 8,
        location: 'Floor 1',
        status: 'Available'
      },
      {
        id: 2,
        name: 'Beta Room',
        capacity: 4,
        location: 'Floor 2',
        status: 'Maintenance'
      }
    ];
    component.searchText = 'beta';

    expect(component.filteredRooms.length).toBe(1);
    expect(component.filteredRooms[0].name).toBe('Beta Room');
  });
});
