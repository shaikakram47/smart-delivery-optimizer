import { Component, OnInit } from '@angular/core';

@Component({
  selector: 'app-driver-list',
  template: `
    <div class="driver-list">
      <h2>Driver Management</h2>
      <p>This component will display and manage all drivers.</p>
    </div>
  `
})
export class DriverListComponent implements OnInit {
  constructor() { }
  ngOnInit() { }
}

