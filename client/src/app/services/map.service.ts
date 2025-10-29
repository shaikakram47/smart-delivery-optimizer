import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { AuthService } from './auth.service';

export interface GeocodeResult {
  latitude: number;
  longitude: number;
  formatted_address: string;
}

export interface RouteOptimization {
  totalDistance: number;
  totalDuration: number;
  waypoint_order: number[];
  legs: Array<{
    distance: { value: number; text: string };
    duration: { value: number; text: string };
    start_address: string;
    end_address: string;
  }>;
}

export interface DriverSuggestion {
  driver: any;
  distanceToPickup: number;
  totalDistance: number;
  score: number;
}

export interface DeliverySuggestion {
  delivery: any;
  distance: number;
  score: number;
}

@Injectable({
  providedIn: 'root'
})
export class MapService {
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

  geocodeAddress(address: string): Observable<GeocodeResult> {
    return this.http.post<GeocodeResult>(`${this.apiUrl}/optimization/geocode`, {
      address
    }, {
      headers: this.getHeaders()
    });
  }

  optimizeRoute(data: {
    driverId: string;
    deliveryIds: string[];
    startLocation?: {
      type: string;
      coordinates: number[];
    };
  }): Observable<{
    message: string;
    route: any;
    optimization: {
      totalDistance: number;
      totalDuration: number;
      score: number;
    };
  }> {
    return this.http.post(`${this.apiUrl}/optimization/optimize`, data, {
      headers: this.getHeaders()
    });
  }

  findDrivers(data: {
    pickupLocation: {
      coordinates: number[];
    };
    deliveryLocation: {
      coordinates: number[];
    };
    maxDistance?: number;
  }): Observable<{
    drivers: DriverSuggestion[];
    total: number;
  }> {
    return this.http.post(`${this.apiUrl}/optimization/find-drivers`, data, {
      headers: this.getHeaders()
    });
  }

  getSuggestions(driverId: string, limit?: number): Observable<DeliverySuggestion[]> {
    let params = new URLSearchParams();
    params.set('driverId', driverId);
    if (limit) {
      params.set('limit', limit.toString());
    }

    return this.http.get<DeliverySuggestion[]>(`${this.apiUrl}/optimization/suggestions?${params}`, {
      headers: this.getHeaders()
    });
  }

  // Utility method to calculate distance between two points
  calculateDistance(lat1: number, lon1: number, lat2: number, lon2: number): number {
    const R = 6371; // Earth's radius in kilometers
    const dLat = (lat2 - lat1) * Math.PI / 180;
    const dLon = (lon2 - lon1) * Math.PI / 180;
    const a = Math.sin(dLat/2) * Math.sin(dLat/2) +
      Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
      Math.sin(dLon/2) * Math.sin(dLon/2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
    return R * c;
  }

  // Get current location using browser geolocation API
  getCurrentLocation(): Promise<{ latitude: number; longitude: number }> {
    return new Promise((resolve, reject) => {
      if (!navigator.geolocation) {
        reject('Geolocation is not supported by this browser.');
        return;
      }

      navigator.geolocation.getCurrentPosition(
        (position) => {
          resolve({
            latitude: position.coords.latitude,
            longitude: position.coords.longitude
          });
        },
        (error) => {
          reject(error.message);
        },
        {
          enableHighAccuracy: true,
          timeout: 10000,
          maximumAge: 300000
        }
      );
    });
  }
}

