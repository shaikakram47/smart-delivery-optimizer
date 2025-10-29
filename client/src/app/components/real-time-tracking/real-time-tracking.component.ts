import { Component, OnInit } from '@angular/core';

@Component({
  selector: 'app-real-time-tracking',
  template: `
    <div class="real-time-tracking">
      <h2>Real-time Tracking</h2>
      <p>This component will show live tracking of drivers and deliveries.</p>
    </div>
  `
})
export class RealTimeTrackingComponent implements OnInit {
  constructor() { }
  ngOnInit() { }
}

