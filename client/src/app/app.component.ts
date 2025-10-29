import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from './services/auth.service';

@Component({
  selector: 'app-root',
  template: `
    <div class="app-container">
      <app-navbar *ngIf="isLoggedIn"></app-navbar>
      <div class="main-content" [class.with-navbar]="isLoggedIn">
        <app-sidebar *ngIf="isLoggedIn"></app-sidebar>
        <div class="content-area" [class.with-sidebar]="isLoggedIn">
          <router-outlet></router-outlet>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .app-container {
      min-height: 100vh;
      background-color: #f8f9fa;
    }
    
    .main-content {
      min-height: calc(100vh - 76px);
    }
    
    .main-content.with-navbar {
      padding-top: 76px;
    }
    
    .content-area {
      padding: 20px;
    }
    
    .content-area.with-sidebar {
      margin-left: 250px;
    }
    
    @media (max-width: 768px) {
      .content-area.with-sidebar {
        margin-left: 0;
      }
    }
  `]
})
export class AppComponent implements OnInit {
  isLoggedIn = false;

  constructor(
    private authService: AuthService,
    private router: Router
  ) {}

  ngOnInit() {
    this.authService.isAuthenticated$.subscribe(isAuth => {
      this.isLoggedIn = isAuth;
    });
  }
}

