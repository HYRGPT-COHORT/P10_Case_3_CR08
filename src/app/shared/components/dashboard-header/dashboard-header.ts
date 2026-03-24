import { Component, EventEmitter, Input, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-dashboard-header',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './dashboard-header.html',
  styleUrl: './dashboard-header.css'
})
export class DashboardHeaderComponent {
  @Input() title: string = 'Issue Tracking System';
  @Input() searchPlaceholder: string = 'Search issue by summary or description';
  @Output() searchChange = new EventEmitter<string>();

  searchText: string = '';

  /**
   * Handle search input change
   */
  onSearchChange(): void {
    this.searchChange.emit(this.searchText);
  }

  /**
   * Clear search
   */
  clearSearch(): void {
    this.searchText = '';
    this.searchChange.emit('');
  }
}
