import { Component, OnInit } from '@angular/core';
import { Router, NavigationEnd } from '@angular/router';
import { filter } from 'rxjs/operators';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-sidebar',
  template: `
    <div class="sidebar">
      <div class="sidebar-content">
        <ul class="nav flex-column">
          <li class="nav-item">
            <a class="nav-link" routerLink="/dashboard" routerLinkActive="active" [routerLinkActiveOptions]="{exact: true}">
              <i class="fas fa-tachometer-alt me-2"></i>Dashboard
            </a>
          </li>
          <li class="nav-item">
            <a class="nav-link" routerLink="/deliveries" routerLinkActive="active">
              <i class="fas fa-shipping-fast me-2"></i>Deliveries
            </a>
          </li>
          <li class="nav-item">
            <a class="nav-link" routerLink="/drivers" routerLinkActive="active">
              <i class="fas fa-truck me-2"></i>Drivers
            </a>
          </li>
          <li class="nav-item">
            <a class="nav-link" routerLink="/optimization" routerLinkActive="active">
              <i class="fas fa-route me-2"></i>Route Optimization
            </a>
          </li>
          <li class="nav-item">
            <a class="nav-link" routerLink="/tracking" routerLinkActive="active">
              <i class="fas fa-map-marked-alt me-2"></i>Live Tracking
            </a>
          </li>
          
          <!-- Admin Only Section -->
          <li class="nav-item" *ngIf="isAdmin()">
            <hr class="my-2">
            <small class="text-muted px-3">Administration</small>
          </li>
          <li class="nav-item" *ngIf="isAdmin()">
            <a class="nav-link" href="#">
              <i class="fas fa-users me-2"></i>Users
            </a>
          </li>
          <li class="nav-item" *ngIf="isAdmin()">
            <a class="nav-link" href="#">
              <i class="fas fa-chart-bar me-2"></i>Analytics
            </a>
          </li>
        </ul>
      </div>
    </div>
  `,
  styles: [`
    .sidebar {
      position: fixed;
      top: 76px;
      left: 0;
      width: 250px;
      height: calc(100vh - 76px);
      background: white;
      box-shadow: 2px 0 10px rgba(0, 0, 0, 0.1);
      z-index: 100;
      overflow-y: auto;
    }

    .sidebar-content {
      padding: 20px 0;
    }

    .nav-link {
      color: #495057 !important;
      padding: 12px 20px;
      border-radius: 8px;
      margin: 4px 8px;
      transition: all 0.3s ease;
      text-decoration: none;
    }

    .nav-link:hover {
      background-color: #f8f9fa;
      color: #667eea !important;
    }

    .nav-link.active {
      background-color: #667eea;
      color: white !important;
    }

    .nav-link i {
      width: 20px;
      text-align: center;
    }

    @media (max-width: 768px) {
      .sidebar {
        transform: translateX(-100%);
        transition: transform 0.3s ease;
      }
      
      .sidebar.show {
        transform: translateX(0);
      }
    }
  `]
})
export class SidebarComponent implements OnInit {
  currentRoute = '';

  constructor(
    private router: Router,
    private authService: AuthService
  ) {}

  ngOnInit() {
    this.router.events
      .pipe(filter(event => event instanceof NavigationEnd))
      .subscribe((event: NavigationEnd) => {
        this.currentRoute = event.url;
      });
  }

  isAdmin(): boolean {
    return this.authService.isAdmin();
  }

  isDriver(): boolean {
    return this.authService.isDriver();
  }

  isDispatcher(): boolean {
    return this.authService.isDispatcher();
  }
}

