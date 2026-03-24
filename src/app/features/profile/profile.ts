import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { AuthService } from '../../core/services/auth';
import { User } from '../../models/user.model';
import { ROLE_DISPLAY_NAMES } from '../../constants/roles';
import { AvatarComponent } from '../../shared/components/avatar/avatar';

@Component({
  selector: 'app-profile',
  standalone: true,
  imports: [CommonModule, RouterModule, AvatarComponent],
  templateUrl: './profile.html',
  styleUrl: './profile.css'
})
export class ProfileComponent implements OnInit {
  currentUser: User | null = null;

  constructor(private authService: AuthService) {}

  ngOnInit(): void {
    this.currentUser = this.authService.getCurrentUser();
  }

  getRoleDisplayName(): string {
    if (this.currentUser?.role) {
      return ROLE_DISPLAY_NAMES[this.currentUser.role];
    }
    return 'Unknown';
  }

  getAvatarInitial(): string {
    if (this.currentUser?.username) {
      return this.currentUser.username.charAt(0).toUpperCase();
    }
    return '?';
  }

  goBack(): void {
    this.authService.navigateToDashboard();
  }
}
