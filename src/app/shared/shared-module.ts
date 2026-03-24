import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AvatarComponent } from './components/avatar/avatar';
import { IssueCardComponent } from './components/issue-card/issue-card';
import { EmptyStateComponent } from './components/empty-state/empty-state';


@NgModule({
  declarations: [],
  imports: [
    CommonModule,
    AvatarComponent,  // ✅ Import standalone avatar component
    IssueCardComponent,
    EmptyStateComponent  ],
  exports: [
    CommonModule,
    AvatarComponent,  // ✅ Export so other modules can use it
    IssueCardComponent,
    EmptyStateComponent
  ]
})
export class SharedModule {}
