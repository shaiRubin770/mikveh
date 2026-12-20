import { Component, inject } from '@angular/core';
import { EditorComponent } from './editor.component';
import { AdminAuthService } from '../app/admin/admin-auth.service';
import { UsageComponent } from './usage.component';

@Component({
  selector: 'app-admin',
  imports: [EditorComponent, UsageComponent],
  templateUrl: './admin.component.html',
})
export class AdminComponent {
  readonly auth = inject(AdminAuthService);
  tab: 'content' | 'ads' | 'usage' = 'content';
}
