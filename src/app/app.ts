import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { ToastComponent } from './shared/components/toast/toast';
@Component({
  selector: 'app-root',
  standalone: true,
  imports: [
    RouterOutlet,
    ToastComponent  
  ],
  template: `
    <router-outlet></router-outlet>
    <app-toast></app-toast>  <!-- ✅ Add this -->
  `,
  styleUrls: ['./app.css']
})
export class App {
  title = 'issue-tracker';
}
