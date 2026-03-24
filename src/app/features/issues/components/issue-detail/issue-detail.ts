import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Router, ActivatedRoute } from '@angular/router';

@Component({
  selector: 'app-issue-detail',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './issue-detail.html',
  styleUrl: './issue-detail.css'
})
export class IssueDetailComponent implements OnInit {
  issueId: string = '';

  constructor(
    private router: Router,
    private route: ActivatedRoute
  ) {}

  ngOnInit(): void {
    this.issueId = this.route.snapshot.params['id'];
    console.log('Viewing issue:', this.issueId);
  }

  goBack(): void {
    this.router.navigate(['/issues']);
  }
}
