import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { AuthGuard } from './guards/auth.guard';

const routes: Routes = [
  { path: '', redirectTo: '/login', pathMatch: 'full' },
  { path: 'login', component: LoginComponent },
  {
    path: 'dashboard',
    component: DashboardComponent,
    canActivate: [AuthGuard]
  },
  {
    path: 'deliveries',
    component: DeliveryListComponent,
    canActivate: [AuthGuard]
  },
  {
    path: 'deliveries/new',
    component: DeliveryFormComponent,
    canActivate: [AuthGuard]
  },
  {
    path: 'deliveries/:id/edit',
    component: DeliveryFormComponent,
    canActivate: [AuthGuard]
  },
  {
    path: 'drivers',
    component: DriverListComponent,
    canActivate: [AuthGuard]
  },
  {
    path: 'drivers/new',
    component: DriverFormComponent,
    canActivate: [AuthGuard]
  },
  {
    path: 'drivers/:id/edit',
    component: DriverFormComponent,
    canActivate: [AuthGuard]
  },
  {
    path: 'optimization',
    component: RouteOptimizationComponent,
    canActivate: [AuthGuard]
  },
  {
    path: 'tracking',
    component: RealTimeTrackingComponent,
    canActivate: [AuthGuard]
  },
  { path: '**', redirectTo: '/login' }
];

@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule]
})
export class AppRoutingModule { }

