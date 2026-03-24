import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { AuthService } from '../../../../core/services/auth';

@Component({
  selector: 'app-issue-list',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './issue-list.html',
  styleUrl: './issue-list.css'
})
export class IssueListComponent implements OnInit {
  
  constructor(private authService: AuthService) {}

  ngOnInit(): void {
    console.log('Issue List Component loaded');
  }

  goBack(): void {
    this.authService.navigateToDashboard();
  }
}
