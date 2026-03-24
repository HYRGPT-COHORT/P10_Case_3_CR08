import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { User } from '../../../models/user.model';

@Component({
  selector: 'app-avatar',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="avatar-container" [ngClass]="'avatar-' + size">
      <!-- Profile URL only -->
      <img 
        *ngIf="user?.profile && !imageError" 
        [src]="user?.profile" 
        [alt]="user?.username || 'User'"
        class="avatar-image"
        (error)="onImageError()"
      />
      
      <!-- Fallback to initials (no Gravatar) -->
      <div *ngIf="!user?.profile || imageError" class="avatar-initials" [style.background-color]="getAvatarColor()">
        {{ getInitials() }}
      </div>
    </div>
  `,
  styles: [`
    .avatar-container {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      border-radius: 50%;
      overflow: hidden;
      flex-shrink: 0;
    }

    .avatar-small {
      width: 32px;
      height: 32px;
      font-size: 14px;
    }

    .avatar-medium {
      width: 40px;
      height: 40px;
      font-size: 16px;
    }

    .avatar-large {
      width: 80px;
      height: 80px;
      font-size: 32px;
    }

    .avatar-xlarge {
      width: 120px;
      height: 120px;
      font-size: 48px;
    }

    .avatar-image {
      width: 100%;
      height: 100%;
      object-fit: cover;
    }

    .avatar-initials {
      width: 100%;
      height: 100%;
      display: flex;
      align-items: center;
      justify-content: center;
      color: white;
      font-weight: 600;
      text-transform: uppercase;
    }
  `]
})
export class AvatarComponent {
  @Input() user?: User | null;
  @Input() size: 'small' | 'medium' | 'large' | 'xlarge' = 'medium';
  
  imageError = false;

  getInitials(): string {
    if (!this.user?.username) return '?';
    
    const words = this.user.username.trim().split(' ');
    if (words.length >= 2) {
      return (words[0][0] + words[words.length - 1][0]).toUpperCase();
    }
    return this.user.username.substring(0, 2).toUpperCase();
  }

  getAvatarColor(): string {
    if (!this.user?.username) return '#94a3b8';
    
    // Generate consistent color from username
    const colors = [
      '#3b82f6', '#8b5cf6', '#ec4899', '#f59e0b', 
      '#10b981', '#06b6d4', '#6366f1', '#f43f5e'
    ];
    
    const hash = this.user.username.split('').reduce(
      (acc, char) => char.charCodeAt(0) + acc, 
      0
    );
    
    return colors[hash % colors.length];
  }

  onImageError(): void {
    this.imageError = true;
  }
}
