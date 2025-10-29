import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { AuthService } from './auth.service';

export interface Driver {
  _id: string;
  user: {
    _id: string;
    name: string;
    email: string;
    phone: string;
  };
  licenseNumber: string;
  vehicleType: 'bike' | 'car' | 'van' | 'truck';
  vehicleCapacity: number;
  currentLocation: {
    type: string;
    coordinates: number[];
  };
  isAvailable: boolean;
  isOnline: boolean;
  currentDelivery?: string;
  rating: number;
  totalDeliveries: number;
  workingHours: {
    start: string;
    end: string;
  };
  createdAt: string;
  updatedAt: string;
}

export interface DriverListResponse {
  drivers: Driver[];
  totalPages: number;
  currentPage: number;
  total: number;
}

export interface DriverStats {
  totalDeliveries: number;
  completedDeliveries: number;
  successRate: number;
  rating: number;
  isOnline: boolean;
  isAvailable: boolean;
}

@Injectable({
  providedIn: 'root'
})
export class DriverService {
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

  getDrivers(params?: {
    available?: boolean;
    online?: boolean;
    page?: number;
    limit?: number;
  }): Observable<DriverListResponse> {
    let httpParams = new HttpParams();
    
    if (params) {
      Object.keys(params).forEach(key => {
        if (params[key as keyof typeof params] !== undefined) {
          httpParams = httpParams.set(key, params[key as keyof typeof params]!.toString());
        }
      });
    }

    return this.http.get<DriverListResponse>(`${this.apiUrl}/drivers`, {
      params: httpParams,
      headers: this.getHeaders()
    });
  }

  getDriver(id: string): Observable<Driver> {
    return this.http.get<Driver>(`${this.apiUrl}/drivers/${id}`, {
      headers: this.getHeaders()
    });
  }

  createDriver(driver: Partial<Driver>): Observable<Driver> {
    return this.http.post<Driver>(`${this.apiUrl}/drivers`, driver, {
      headers: this.getHeaders()
    });
  }

  updateDriver(id: string, driver: Partial<Driver>): Observable<Driver> {
    return this.http.put<Driver>(`${this.apiUrl}/drivers/${id}`, driver, {
      headers: this.getHeaders()
    });
  }

  updateDriverLocation(id: string, longitude: number, latitude: number): Observable<any> {
    return this.http.patch(`${this.apiUrl}/drivers/${id}/location`, {
      longitude,
      latitude
    }, {
      headers: this.getHeaders()
    });
  }

  updateDriverAvailability(id: string, isAvailable?: boolean, isOnline?: boolean): Observable<any> {
    return this.http.patch(`${this.apiUrl}/drivers/${id}/availability`, {
      isAvailable,
      isOnline
    }, {
      headers: this.getHeaders()
    });
  }

  getNearbyDrivers(lng: number, lat: number, radius: number): Observable<Driver[]> {
    return this.http.get<Driver[]>(`${this.apiUrl}/drivers/near/${lng}/${lat}/${radius}`, {
      headers: this.getHeaders()
    });
  }

  getDriverStats(id: string): Observable<DriverStats> {
    return this.http.get<DriverStats>(`${this.apiUrl}/drivers/${id}/stats`, {
      headers: this.getHeaders()
    });
  }
}

