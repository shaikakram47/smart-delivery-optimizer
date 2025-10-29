import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { AuthService } from './auth.service';

export interface Route {
  _id: string;
  driver: string;
  deliveries: Array<{
    delivery: string;
    sequence: number;
    estimatedArrival?: string;
    actualArrival?: string;
    status: 'pending' | 'completed' | 'skipped';
  }>;
  startLocation: {
    type: string;
    coordinates: number[];
  };
  endLocation: {
    type: string;
    coordinates: number[];
  };
  totalDistance: number;
  totalDuration: number;
  status: 'planned' | 'active' | 'completed' | 'cancelled';
  startTime?: string;
  endTime?: string;
  actualDistance?: number;
  actualDuration?: number;
  optimizationScore?: number;
  createdAt: string;
}

export interface RouteListResponse {
  routes: Route[];
  totalPages: number;
  currentPage: number;
  total: number;
}

export interface RouteStats {
  totalDeliveries: number;
  completedDeliveries: number;
  completionRate: number;
  plannedDistance: number;
  plannedDuration: number;
  actualDistance?: number;
  actualDuration?: number;
  optimizationScore?: number;
  status: string;
}

@Injectable({
  providedIn: 'root'
})
export class RouteService {
  private apiUrl = 'http://localhost:5000/api';

  constructor(
    private http: HttpClient,
    private authService: AuthService
  ) {}

  private getHeaders() {
    const token = this.authService.getToken();
    return {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json'
    };
  }

  getRoutes(params?: {
    driver?: string;
    status?: string;
    page?: number;
    limit?: number;
  }): Observable<RouteListResponse> {
    let httpParams = new HttpParams();
    
    if (params) {
      Object.keys(params).forEach(key => {
        if (params[key as keyof typeof params] !== undefined) {
          httpParams = httpParams.set(key, params[key as keyof typeof params]!.toString());
        }
      });
    }

    return this.http.get<RouteListResponse>(`${this.apiUrl}/routes`, {
      params: httpParams,
      headers: this.getHeaders()
    });
  }

  getRoute(id: string): Observable<Route> {
    return this.http.get<Route>(`${this.apiUrl}/routes/${id}`, {
      headers: this.getHeaders()
    });
  }

  createRoute(route: Partial<Route>): Observable<Route> {
    return this.http.post<Route>(`${this.apiUrl}/routes`, route, {
      headers: this.getHeaders()
    });
  }

  updateRoute(id: string, route: Partial<Route>): Observable<Route> {
    return this.http.put<Route>(`${this.apiUrl}/routes/${id}`, route, {
      headers: this.getHeaders()
    });
  }

  startRoute(id: string): Observable<any> {
    return this.http.patch(`${this.apiUrl}/routes/${id}/start`, {}, {
      headers: this.getHeaders()
    });
  }

  completeRoute(id: string): Observable<any> {
    return this.http.patch(`${this.apiUrl}/routes/${id}/complete`, {}, {
      headers: this.getHeaders()
    });
  }

  updateDeliveryStatus(routeId: string, deliveryId: string, status: string, location?: { longitude: number; latitude: number }, notes?: string): Observable<any> {
    return this.http.patch(`${this.apiUrl}/routes/${routeId}/delivery/${deliveryId}/status`, {
      status,
      location,
      notes
    }, {
      headers: this.getHeaders()
    });
  }

  getRouteStats(id: string): Observable<RouteStats> {
    return this.http.get<RouteStats>(`${this.apiUrl}/routes/${id}/stats`, {
      headers: this.getHeaders()
    });
  }

  getActiveRoutesForDriver(driverId: string): Observable<Route[]> {
    return this.http.get<Route[]>(`${this.apiUrl}/routes/driver/${driverId}/active`, {
      headers: this.getHeaders()
    });
  }
}

