import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { AuthService } from '../../../../core/services/auth';

@Component({
  selector: 'app-project-list',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './project-list.html',
  styleUrl: './project-list.css'
})
export class ProjectListComponent implements OnInit {
  
  constructor(private authService: AuthService) {}

  ngOnInit(): void {
    console.log('Project List Component loaded');
  }

  goBack(): void {
    this.authService.navigateToDashboard();
  }
}
