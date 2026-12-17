import { Routes } from '@angular/router';
import { Login } from './features/auth/login/login';
import { Dashboard } from './features/employee/dashboard/dashboard';
import { Profile } from './features/employee/profile/profile';
import { SearchBookRooms } from './features/employee/rooms/search-book-rooms/search-book-rooms';
import { MyBookings } from './features/employee/bookings/my-bookings/my-bookings';
import { Dashboard as AdminDashboard } from './features/admin/dashboard/dashboard';
import { Dashboard as FacilitiesDashboard } from './features/facilities/dashboard/dashboard';
import { RoomList as FacilitiesRoomList } from './features/facilities/rooms/room-list/room-list';
import { EmployeeList } from './features/admin/employees/employee-list/employee-list';
import { RoomList } from './features/admin/rooms/room-list/room-list';
import { BookingList as AdminBookingList } from './features/admin/bookings/booking-list/booking-list';
import { BookingList as FacilitiesBookingList } from './features/facilities/bookings/booking-list/booking-list';
import { AdminAccessPage } from './features/admin/access/access-page';
import { AdminCreateUser } from './features/admin/users/create-user/create-user';
import { authGuard } from './core/guards/auth.guard';
import { roleGuard } from './core/guards/role.guard';
import { AppLayout } from './shared/components/app-layout/app-layout';

export const routes: Routes = [
  { path: '', component: Login, pathMatch: 'full' },
  {
    path: '',
    component: AppLayout,
    canActivate: [authGuard, roleGuard],
    children: [
      {
        path: 'employee/dashboard',
        component: Dashboard,
        canActivate: [roleGuard],
        data: { roles: ['Employee'] }
      },
      {
        path: 'employee/profile',
        component: Profile,
        canActivate: [roleGuard],
        data: { roles: ['Employee'] }
      },
      {
        path: 'employee/rooms',
        component: SearchBookRooms,
        canActivate: [roleGuard],
        data: { roles: ['Employee'] }
      },
      {
        path: 'employee/bookings',
        component: MyBookings,
        canActivate: [roleGuard],
        data: { roles: ['Employee'] }
      },
      {
        path: 'admin/dashboard',
        component: AdminDashboard,
        canActivate: [roleGuard],
        data: { roles: ['Administrator'] }
      },
      {
        path: 'admin/employees',
        component: EmployeeList,
        canActivate: [roleGuard],
        data: { roles: ['Administrator'] }
      },
      {
        path: 'admin/rooms',
        component: RoomList,
        canActivate: [roleGuard],
        data: { roles: ['Administrator'] }
      },
      {
        path: 'admin/bookings',
        component: AdminBookingList,
        canActivate: [roleGuard],
        data: { roles: ['Administrator'] }
      },
      {
        path: 'admin/users/new',
        component: AdminCreateUser,
        canActivate: [roleGuard],
        data: { roles: ['Administrator'] }
      },
      {
        path: 'admin/users',
        component: AdminAccessPage,
        canActivate: [roleGuard],
        data: { roles: ['Administrator'] }
      },
      {
        path: 'facilities/dashboard',
        component: FacilitiesDashboard,
        canActivate: [roleGuard],
        data: { roles: ['Facilities Manager'] }
      },
      {
        path: 'facilities/rooms',
        component: FacilitiesRoomList,
        canActivate: [roleGuard],
        data: { roles: ['Facilities Manager'] }
      },
      {
        path: 'facilities/bookings',
        component: FacilitiesBookingList,
        canActivate: [roleGuard],
        data: { roles: ['Facilities Manager'] }
      }
    ]
  },
  { path: '**', redirectTo: '' }
];