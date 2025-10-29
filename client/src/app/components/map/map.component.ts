import { Component, OnInit, Input, OnDestroy } from '@angular/core';
import * as L from 'leaflet';

export interface MapMarker {
  id: string;
  position: [number, number];
  title: string;
  type: 'pickup' | 'delivery' | 'driver';
  data?: any;
}

@Component({
  selector: 'app-map',
  template: `
    <div id="map" class="map-container"></div>
  `,
  styles: [`
    .map-container {
      height: 400px;
      width: 100%;
      border-radius: 8px;
    }
  `]
})
export class MapComponent implements OnInit, OnDestroy {
  @Input() markers: MapMarker[] = [];
  @Input() center: [number, number] = [40.7128, -74.0060]; // Default to NYC
  @Input() zoom: number = 13;

  private map: L.Map | undefined;
  private markerLayer: L.LayerGroup | undefined;

  ngOnInit() {
    this.initMap();
  }

  ngOnDestroy() {
    if (this.map) {
      this.map.remove();
    }
  }

  private initMap() {
    // Initialize the map
    this.map = L.map('map').setView(this.center, this.zoom);

    // Add OpenStreetMap tiles
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '© OpenStreetMap contributors'
    }).addTo(this.map);

    // Create marker layer group
    this.markerLayer = L.layerGroup().addTo(this.map);

    // Add markers
    this.addMarkers();
  }

  private addMarkers() {
    if (!this.map || !this.markerLayer) return;

    // Clear existing markers
    this.markerLayer.clearLayers();

    this.markers.forEach(marker => {
      const icon = this.getMarkerIcon(marker.type);
      const leafletMarker = L.marker(marker.position, { icon })
        .addTo(this.markerLayer!)
        .bindPopup(marker.title);

      // Add click event
      leafletMarker.on('click', () => {
        this.onMarkerClick(marker);
      });
    });

    // Fit map to show all markers
    if (this.markers.length > 0) {
      const group = new L.featureGroup(this.markerLayer.getLayers());
      this.map.fitBounds(group.getBounds().pad(0.1));
    }
  }

  private getMarkerIcon(type: string): L.Icon {
    const iconConfig = {
      pickup: {
        iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-red.png',
        shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/0.7.7/images/marker-shadow.png',
        iconSize: [25, 41],
        iconAnchor: [12, 41],
        popupAnchor: [1, -34],
        shadowSize: [41, 41]
      },
      delivery: {
        iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-green.png',
        shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/0.7.7/images/marker-shadow.png',
        iconSize: [25, 41],
        iconAnchor: [12, 41],
        popupAnchor: [1, -34],
        shadowSize: [41, 41]
      },
      driver: {
        iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-blue.png',
        shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/0.7.7/images/marker-shadow.png',
        iconSize: [25, 41],
        iconAnchor: [12, 41],
        popupAnchor: [1, -34],
        shadowSize: [41, 41]
      }
    };

    return L.icon(iconConfig[type as keyof typeof iconConfig] || iconConfig.pickup);
  }

  private onMarkerClick(marker: MapMarker) {
    console.log('Marker clicked:', marker);
    // Emit event or handle marker click
  }

  // Public methods for external control
  public addMarker(marker: MapMarker) {
    this.markers.push(marker);
    this.addMarkers();
  }

  public removeMarker(id: string) {
    this.markers = this.markers.filter(m => m.id !== id);
    this.addMarkers();
  }

  public updateMarker(id: string, marker: Partial<MapMarker>) {
    const index = this.markers.findIndex(m => m.id === id);
    if (index !== -1) {
      this.markers[index] = { ...this.markers[index], ...marker };
      this.addMarkers();
    }
  }

  public setCenter(position: [number, number], zoom?: number) {
    if (this.map) {
      this.map.setView(position, zoom || this.zoom);
    }
  }

  public fitBounds() {
    if (this.map && this.markers.length > 0) {
      const group = new L.featureGroup(this.markerLayer!.getLayers());
      this.map.fitBounds(group.getBounds().pad(0.1));
    }
  }
}

