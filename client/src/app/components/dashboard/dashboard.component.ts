import { Component, OnInit } from '@angular/core';
import { DeliveryService, Delivery } from '../../services/delivery.service';
import { DriverService, Driver } from '../../services/driver.service';
import { RouteService, Route } from '../../services/route.service';

@Component({
  selector: 'app-dashboard',
  template: `
    <div class="dashboard">
      <div class="row mb-4">
        <div class="col-12">
          <h2><i class="fas fa-tachometer-alt me-2"></i>Dashboard</h2>
          <p class="text-muted">Overview of your delivery operations</p>
        </div>
      </div>

      <!-- Statistics Cards -->
      <div class="row mb-4">
        <div class="col-md-3 col-sm-6 mb-3">
          <div class="dashboard-card text-center">
            <div class="icon text-primary">
              <i class="fas fa-shipping-fast"></i>
            </div>
            <div class="number">{{ stats.totalDeliveries }}</div>
            <div class="label">Total Deliveries</div>
          </div>
        </div>
        <div class="col-md-3 col-sm-6 mb-3">
          <div class="dashboard-card text-center">
            <div class="icon text-success">
              <i class="fas fa-check-circle"></i>
            </div>
            <div class="number">{{ stats.completedDeliveries }}</div>
            <div class="label">Completed</div>
          </div>
        </div>
        <div class="col-md-3 col-sm-6 mb-3">
          <div class="dashboard-card text-center">
            <div class="icon text-warning">
              <i class="fas fa-truck"></i>
            </div>
            <div class="number">{{ stats.activeDrivers }}</div>
            <div class="label">Active Drivers</div>
          </div>
        </div>
        <div class="col-md-3 col-sm-6 mb-3">
          <div class="dashboard-card text-center">
            <div class="icon text-info">
              <i class="fas fa-route"></i>
            </div>
            <div class="number">{{ stats.activeRoutes }}</div>
            <div class="label">Active Routes</div>
          </div>
        </div>
      </div>

      <!-- Charts and Recent Activity -->
      <div class="row">
        <!-- Recent Deliveries -->
        <div class="col-lg-8 mb-4">
          <div class="card">
            <div class="card-header">
              <h5 class="mb-0"><i class="fas fa-list me-2"></i>Recent Deliveries</h5>
            </div>
            <div class="card-body">
              <div class="table-responsive">
                <table class="table table-hover">
                  <thead>
                    <tr>
                      <th>Order #</th>
                      <th>Customer</th>
                      <th>Status</th>
                      <th>Priority</th>
                      <th>Driver</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr *ngFor="let delivery of recentDeliveries">
                      <td>{{ delivery.orderNumber }}</td>
                      <td>{{ delivery.customer.name }}</td>
                      <td>
                        <span class="status-badge status-{{ delivery.status }}">
                          {{ delivery.status | titlecase }}
                        </span>
                      </td>
                      <td>
                        <span class="priority-badge priority-{{ delivery.priority }}">
                          {{ delivery.priority | titlecase }}
                        </span>
                      </td>
                      <td>
                        <span *ngIf="delivery.assignedDriver; else noDriver">
                          {{ getDriverName(delivery.assignedDriver) }}
                        </span>
                        <ng-template #noDriver>
                          <span class="text-muted">Unassigned</span>
                        </ng-template>
                      </td>
                      <td>
                        <button class="btn btn-sm btn-outline-primary" (click)="viewDelivery(delivery)">
                          <i class="fas fa-eye"></i>
                        </button>
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
              <div class="text-center mt-3">
                <a routerLink="/deliveries" class="btn btn-primary">View All Deliveries</a>
              </div>
            </div>
          </div>
        </div>

        <!-- Quick Actions and Driver Status -->
        <div class="col-lg-4">
          <!-- Quick Actions -->
          <div class="card mb-4">
            <div class="card-header">
              <h5 class="mb-0"><i class="fas fa-bolt me-2"></i>Quick Actions</h5>
            </div>
            <div class="card-body">
              <div class="d-grid gap-2">
                <a routerLink="/deliveries/new" class="btn btn-primary">
                  <i class="fas fa-plus me-2"></i>New Delivery
                </a>
                <a routerLink="/drivers/new" class="btn btn-success">
                  <i class="fas fa-user-plus me-2"></i>Add Driver
                </a>
                <a routerLink="/optimization" class="btn btn-warning">
                  <i class="fas fa-route me-2"></i>Optimize Routes
                </a>
                <a routerLink="/tracking" class="btn btn-info">
                  <i class="fas fa-map-marked-alt me-2"></i>Live Tracking
                </a>
              </div>
            </div>
          </div>

          <!-- Driver Status -->
          <div class="card">
            <div class="card-header">
              <h5 class="mb-0"><i class="fas fa-truck me-2"></i>Driver Status</h5>
            </div>
            <div class="card-body">
              <div *ngFor="let driver of drivers" class="d-flex justify-content-between align-items-center mb-2">
                <div>
                  <strong>{{ driver.user.name }}</strong>
                  <br>
                  <small class="text-muted">{{ driver.vehicleType | titlecase }}</small>
                </div>
                <div class="text-end">
                  <span class="badge" [ngClass]="{
                    'bg-success': driver.isOnline && driver.isAvailable,
                    'bg-warning': driver.isOnline && !driver.isAvailable,
                    'bg-secondary': !driver.isOnline
                  }">
                    {{ getDriverStatus(driver) }}
                  </span>
                  <br>
                  <small class="text-muted">Rating: {{ driver.rating }}/5</small>
                </div>
              </div>
              <div class="text-center mt-3">
                <a routerLink="/drivers" class="btn btn-outline-primary btn-sm">Manage Drivers</a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .dashboard {
      padding: 20px;
    }

    .dashboard-card {
      background: white;
      border-radius: 12px;
      padding: 20px;
      box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
      transition: transform 0.2s ease;
      height: 100%;
    }

    .dashboard-card:hover {
      transform: translateY(-2px);
    }

    .dashboard-card .icon {
      font-size: 2.5rem;
      margin-bottom: 15px;
    }

    .dashboard-card .number {
      font-size: 2rem;
      font-weight: 700;
      color: #667eea;
      margin-bottom: 5px;
    }

    .dashboard-card .label {
      color: #6c757d;
      font-size: 0.9rem;
      text-transform: uppercase;
      letter-spacing: 0.5px;
    }

    .status-badge {
      padding: 4px 12px;
      border-radius: 20px;
      font-size: 0.8rem;
      font-weight: 500;
      text-transform: uppercase;
    }

    .status-pending {
      background-color: #fff3cd;
      color: #856404;
    }

    .status-assigned {
      background-color: #d1ecf1;
      color: #0c5460;
    }

    .status-picked_up {
      background-color: #d4edda;
      color: #155724;
    }

    .status-in_transit {
      background-color: #cce5ff;
      color: #004085;
    }

    .status-delivered {
      background-color: #d1f2eb;
      color: #0f5132;
    }

    .priority-badge {
      padding: 2px 8px;
      border-radius: 12px;
      font-size: 0.7rem;
      font-weight: 500;
    }

    .priority-low {
      background-color: #e9ecef;
      color: #495057;
    }

    .priority-normal {
      background-color: #d1ecf1;
      color: #0c5460;
    }

    .priority-high {
      background-color: #fff3cd;
      color: #856404;
    }

    .priority-urgent {
      background-color: #f8d7da;
      color: #721c24;
    }
  `]
})
export class DashboardComponent implements OnInit {
  stats = {
    totalDeliveries: 0,
    completedDeliveries: 0,
    activeDrivers: 0,
    activeRoutes: 0
  };

  recentDeliveries: Delivery[] = [];
  drivers: Driver[] = [];

  constructor(
    private deliveryService: DeliveryService,
    private driverService: DriverService,
    private routeService: RouteService
  ) {}

  ngOnInit() {
    this.loadDashboardData();
  }

  loadDashboardData() {
    // Load recent deliveries
    this.deliveryService.getDeliveries({ limit: 5 }).subscribe({
      next: (response) => {
        this.recentDeliveries = response.deliveries;
        this.stats.totalDeliveries = response.total;
      },
      error: (error) => console.error('Error loading deliveries:', error)
    });

    // Load drivers
    this.driverService.getDrivers({ limit: 10 }).subscribe({
      next: (response) => {
        this.drivers = response.drivers;
        this.stats.activeDrivers = response.drivers.filter(d => d.isOnline).length;
      },
      error: (error) => console.error('Error loading drivers:', error)
    });

    // Load routes
    this.routeService.getRoutes({ status: 'active', limit: 10 }).subscribe({
      next: (response) => {
        this.stats.activeRoutes = response.total;
      },
      error: (error) => console.error('Error loading routes:', error)
    });

    // Calculate completed deliveries
    this.deliveryService.getDeliveries({ status: 'delivered' }).subscribe({
      next: (response) => {
        this.stats.completedDeliveries = response.total;
      },
      error: (error) => console.error('Error loading completed deliveries:', error)
    });
  }

  getDriverName(driverId: string): string {
    const driver = this.drivers.find(d => d._id === driverId);
    return driver ? driver.user.name : 'Unknown';
  }

  getDriverStatus(driver: Driver): string {
    if (!driver.isOnline) return 'Offline';
    if (driver.isAvailable) return 'Available';
    return 'Busy';
  }

  viewDelivery(delivery: Delivery) {
    // Navigate to delivery details or open modal
    console.log('View delivery:', delivery);
  }
}

