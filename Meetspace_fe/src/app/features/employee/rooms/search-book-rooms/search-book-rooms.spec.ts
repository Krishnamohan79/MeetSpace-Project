import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { SearchBookRooms } from './search-book-rooms';

describe('SearchBookRooms', () => {
  let component: SearchBookRooms;
  let fixture: ComponentFixture<SearchBookRooms>;

  beforeEach(async () => {
    localStorage.clear();
    await TestBed.configureTestingModule({
      imports: [SearchBookRooms],
      providers: [provideHttpClient()]
    }).compileComponents();

    fixture = TestBed.createComponent(SearchBookRooms);
    component = fixture.componentInstance;
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should reject an end time before the start time', () => {
    component.date = new Date(Date.now() + 86400000).toISOString().slice(0, 10);
    component.startTime = '11:00';
    component.endTime = '10:00';

    component.searchRooms();

    expect(component.errorMessage).toContain('End time');
  });
});
