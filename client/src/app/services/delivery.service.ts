import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { AuthService } from './auth.service';

export interface Delivery {
  _id: string;
  orderNumber: string;
  customer: {
    name: string;
    phone: string;
    email: string;
  };
  pickupLocation: {
    address: string;
    coordinates: {
      type: string;
      coordinates: number[];
    };
    instructions?: string;
  };
  deliveryLocation: {
    address: string;
    coordinates: {
      type: string;
      coordinates: number[];
    };
    instructions?: string;
  };
  package: {
    weight: number;
    dimensions?: {
      length: number;
      width: number;
      height: number;
    };
    description?: string;
    value?: number;
  };
  priority: 'low' | 'normal' | 'high' | 'urgent';
  status: 'pending' | 'assigned' | 'picked_up' | 'in_transit' | 'delivered' | 'failed' | 'cancelled';
  assignedDriver?: string;
  scheduledPickup: string;
  scheduledDelivery: string;
  actualPickup?: string;
  actualDelivery?: string;
  estimatedDistance?: number;
  estimatedDuration?: number;
  actualDistance?: number;
  actualDuration?: number;
  deliveryFee: number;
  notes?: string;
  trackingHistory: Array<{
    status: string;
    timestamp: string;
    location?: {
      type: string;
      coordinates: number[];
    };
    notes?: string;
  }>;
  createdAt: string;
  updatedAt: string;
}

export interface DeliveryListResponse {
  deliveries: Delivery[];
  totalPages: number;
  currentPage: number;
  total: number;
}

@Injectable({
  providedIn: 'root'
})
export class DeliveryService {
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

  getDeliveries(params?: {
    status?: string;
    driver?: string;
    page?: number;
    limit?: number;
  }): Observable<DeliveryListResponse> {
    let httpParams = new HttpParams();
    
    if (params) {
      Object.keys(params).forEach(key => {
        if (params[key as keyof typeof params] !== undefined) {
          httpParams = httpParams.set(key, params[key as keyof typeof params]!.toString());
        }
      });
    }

    return this.http.get<DeliveryListResponse>(`${this.apiUrl}/deliveries`, {
      params: httpParams,
      headers: this.getHeaders()
    });
  }

  getDelivery(id: string): Observable<Delivery> {
    return this.http.get<Delivery>(`${this.apiUrl}/deliveries/${id}`, {
      headers: this.getHeaders()
    });
  }

  createDelivery(delivery: Partial<Delivery>): Observable<Delivery> {
    return this.http.post<Delivery>(`${this.apiUrl}/deliveries`, delivery, {
      headers: this.getHeaders()
    });
  }

  updateDelivery(id: string, delivery: Partial<Delivery>): Observable<Delivery> {
    return this.http.put<Delivery>(`${this.apiUrl}/deliveries/${id}`, delivery, {
      headers: this.getHeaders()
    });
  }

  updateDeliveryStatus(id: string, status: string, location?: { longitude: number; latitude: number }, notes?: string): Observable<Delivery> {
    return this.http.patch<Delivery>(`${this.apiUrl}/deliveries/${id}/status`, {
      status,
      location,
      notes
    }, {
      headers: this.getHeaders()
    });
  }

  assignDelivery(id: string, driverId: string): Observable<any> {
    return this.http.post(`${this.apiUrl}/deliveries/${id}/assign`, {
      driverId
    }, {
      headers: this.getHeaders()
    });
  }

  getNearbyDeliveries(lng: number, lat: number, radius: number): Observable<Delivery[]> {
    return this.http.get<Delivery[]>(`${this.apiUrl}/deliveries/near/${lng}/${lat}/${radius}`, {
      headers: this.getHeaders()
    });
  }
}

