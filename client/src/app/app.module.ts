import { NgModule } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { HttpClientModule } from '@angular/common/http';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';

import { AppRoutingModule } from './app-routing.module';
import { AppComponent } from './app.component';
import { DashboardComponent } from './components/dashboard/dashboard.component';
import { DeliveryListComponent } from './components/delivery-list/delivery-list.component';
import { DeliveryFormComponent } from './components/delivery-form/delivery-form.component';
import { DriverListComponent } from './components/driver-list/driver-list.component';
import { DriverFormComponent } from './components/driver-form/driver-form.component';
import { RouteOptimizationComponent } from './components/route-optimization/route-optimization.component';
import { MapComponent } from './components/map/map.component';
import { LoginComponent } from './components/login/login.component';
import { NavbarComponent } from './components/navbar/navbar.component';
import { SidebarComponent } from './components/sidebar/sidebar.component';
import { RealTimeTrackingComponent } from './components/real-time-tracking/real-time-tracking.component';

import { AuthService } from './services/auth.service';
import { DeliveryService } from './services/delivery.service';
import { DriverService } from './services/driver.service';
import { RouteService } from './services/route.service';
import { MapService } from './services/map.service';
import { SocketService } from './services/socket.service';

@NgModule({
  declarations: [
    AppComponent,
    DashboardComponent,
    DeliveryListComponent,
    DeliveryFormComponent,
    DriverListComponent,
    DriverFormComponent,
    RouteOptimizationComponent,
    MapComponent,
    LoginComponent,
    NavbarComponent,
    SidebarComponent,
    RealTimeTrackingComponent
  ],
  imports: [
    BrowserModule,
    AppRoutingModule,
    HttpClientModule,
    FormsModule,
    ReactiveFormsModule
  ],
  providers: [
    AuthService,
    DeliveryService,
    DriverService,
    RouteService,
    MapService,
    SocketService
  ],
  bootstrap: [AppComponent]
})
export class AppModule { }

