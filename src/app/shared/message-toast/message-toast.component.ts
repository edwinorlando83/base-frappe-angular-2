import { Component, Input } from '@angular/core';

@Component({
  selector: 'app-message-toast',
  templateUrl: './message-toast.component.html',
  styleUrls: ['./message-toast.component.css'],
  standalone: true,
})
export class MessageToastComponent {
  @Input() message = '';
  @Input() type: 'success' | 'error' | 'info' = 'info';
} 