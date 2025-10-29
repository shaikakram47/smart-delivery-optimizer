import { Component, OnInit } from '@angular/core';

@Component({
  selector: 'app-delivery-list',
  template: `
    <div class="delivery-list">
      <h2>Delivery Management</h2>
      <p>This component will display and manage all deliveries.</p>
    </div>
  `
})
export class DeliveryListComponent implements OnInit {
  constructor() { }
  ngOnInit() { }
}

