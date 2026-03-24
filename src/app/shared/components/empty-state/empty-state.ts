import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';

@Component({
  selector: 'app-empty-state',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './empty-state.html',
  styleUrl: './empty-state.css'
})
export class EmptyStateComponent {
  @Input() icon: string = 'fas fa-folder-open';
  @Input() title: string = 'No Data Available';
  @Input() message: string = 'Get started by creating your first item';
  @Input() actionLabel?: string;
  @Input() actionRoute?: string;
  @Output() actionClick = new EventEmitter<void>();

  /**
   * Handle action button click
   */
  onActionClick(): void {
    this.actionClick.emit();
  }
}
