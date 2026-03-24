import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Router, ActivatedRoute } from '@angular/router';

@Component({
  selector: 'app-edit-issue',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './edit-issue.html',
  styleUrl: './edit-issue.css'
})
export class EditIssueComponent implements OnInit {
  issueId: string = '';

  constructor(
    private router: Router,
    private route: ActivatedRoute
  ) {}

  ngOnInit(): void {
    this.issueId = this.route.snapshot.params['id'];
    console.log('Editing issue:', this.issueId);
  }

  goBack(): void {
    this.router.navigate(['/issues', this.issueId]);
  }
}
