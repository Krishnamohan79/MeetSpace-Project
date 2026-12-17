import { Component } from '@angular/core';
import { BookingList as AdminBookingList } from '../../../admin/bookings/booking-list/booking-list';

@Component({
  selector: 'app-facilities-booking-list',
  standalone: true,
  imports: [AdminBookingList],
  templateUrl: './booking-list.html',
  styleUrl: './booking-list.css'
})
export class BookingList {}
