import { Component, OnInit } from '@angular/core';

@Component({
  selector: 'app-delivery-form',
  template: `
    <div class="delivery-form">
      <h2>Create/Edit Delivery</h2>
      <p>This component will handle delivery creation and editing.</p>
    </div>
  `
})
export class DeliveryFormComponent implements OnInit {
  constructor() { }
  ngOnInit() { }
}

