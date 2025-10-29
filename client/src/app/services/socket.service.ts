import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { io, Socket } from 'socket.io-client';
import { environment } from '../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class SocketService {
  private socket: Socket;

  constructor() {
    this.socket = io('http://localhost:5000', {
      transports: ['websocket']
    });
  }

  // Connection events
  onConnect(): Observable<any> {
    return new Observable(observer => {
      this.socket.on('connect', () => observer.next());
    });
  }

  onDisconnect(): Observable<any> {
    return new Observable(observer => {
      this.socket.on('disconnect', () => observer.next());
    });
  }

  // Driver location updates
  onDriverLocationUpdate(): Observable<{
    driverId: string;
    location: {
      latitude: number;
      longitude: number;
    };
    timestamp: string;
  }> {
    return new Observable(observer => {
      this.socket.on('driver_location_update', (data) => observer.next(data));
    });
  }

  // Delivery status updates
  onDeliveryStatusUpdate(): Observable<{
    deliveryId: string;
    status: string;
    location?: {
      latitude: number;
      longitude: number;
    };
    timestamp: string;
  }> {
    return new Observable(observer => {
      this.socket.on('delivery_status_update', (data) => observer.next(data));
    });
  }

  // Route updates
  onRouteUpdate(): Observable<{
    routeId: string;
    status: string;
    driverId: string;
    timestamp: string;
  }> {
    return new Observable(observer => {
      this.socket.on('route_update', (data) => observer.next(data));
    });
  }

  // New delivery notifications
  onNewDelivery(): Observable<{
    delivery: any;
    timestamp: string;
  }> {
    return new Observable(observer => {
      this.socket.on('new_delivery', (data) => observer.next(data));
    });
  }

  // Driver availability updates
  onDriverAvailabilityUpdate(): Observable<{
    driverId: string;
    isAvailable: boolean;
    isOnline: boolean;
    timestamp: string;
  }> {
    return new Observable(observer => {
      this.socket.on('driver_availability_update', (data) => observer.next(data));
    });
  }

  // Emit events
  emitDriverLocation(driverId: string, location: { latitude: number; longitude: number }) {
    this.socket.emit('driver_location_update', {
      driverId,
      location,
      timestamp: new Date().toISOString()
    });
  }

  emitDeliveryStatusUpdate(deliveryId: string, status: string, location?: { latitude: number; longitude: number }) {
    this.socket.emit('delivery_status_update', {
      deliveryId,
      status,
      location,
      timestamp: new Date().toISOString()
    });
  }

  emitRouteUpdate(routeId: string, status: string, driverId: string) {
    this.socket.emit('route_update', {
      routeId,
      status,
      driverId,
      timestamp: new Date().toISOString()
    });
  }

  emitDriverAvailabilityUpdate(driverId: string, isAvailable: boolean, isOnline: boolean) {
    this.socket.emit('driver_availability_update', {
      driverId,
      isAvailable,
      isOnline,
      timestamp: new Date().toISOString()
    });
  }

  // Join room for specific driver
  joinDriverRoom(driverId: string) {
    this.socket.emit('join_driver_room', driverId);
  }

  // Leave room
  leaveDriverRoom(driverId: string) {
    this.socket.emit('leave_driver_room', driverId);
  }

  // Disconnect
  disconnect() {
    this.socket.disconnect();
  }
}

