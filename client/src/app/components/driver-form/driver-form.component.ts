import { Component, OnInit } from '@angular/core';

@Component({
  selector: 'app-driver-form',
  template: `
    <div class="driver-form">
      <h2>Create/Edit Driver</h2>
      <p>This component will handle driver creation and editing.</p>
    </div>
  `
})
export class DriverFormComponent implements OnInit {
  constructor() { }
  ngOnInit() { }
}

