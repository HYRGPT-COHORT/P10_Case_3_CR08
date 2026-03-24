import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Router, ActivatedRoute } from '@angular/router';

@Component({
  selector: 'app-edit-project',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './edit-project.html',
  styleUrl: './edit-project.css'
})
export class EditProjectComponent implements OnInit {
  projectId: string = '';

  constructor(
    private router: Router,
    private route: ActivatedRoute
  ) {}

  ngOnInit(): void {
    this.projectId = this.route.snapshot.params['id'];
    console.log('Editing project:', this.projectId);
  }

  goBack(): void {
    this.router.navigate(['/projects', this.projectId]);
  }
}
