import { Component, EventEmitter, Input, Output } from '@angular/core';
import { IconComponent } from '../icon/icon.component';

@Component({
  selector: 'app-empty-state',
  standalone: true,
  imports: [IconComponent],
  template: `
    <div class="min-h-[360px] rounded-[18px] border border-dashed border-[#dbcac0] bg-white/75 p-8 flex flex-col items-center justify-center text-center">
      <div class="w-[72px] h-[72px] rounded-full bg-brand-soft text-brand flex items-center justify-center mb-4">
        <app-icon [name]="icon" [size]="32" />
      </div>
      <h3 class="text-[20px] font-extrabold text-ink tracking-tight mb-1.5">{{ title }}</h3>
      <p class="text-[14px] text-muted max-w-md mb-5">{{ message }}</p>
      @if (actionLabel) {
        <button
          type="button"
          (click)="actionClick.emit()"
          class="h-[44px] px-[18px] rounded-[12px] bg-brand hover:bg-brand-dark text-white text-[14px] font-bold shadow-[0_8px_18px_rgb(217_72_15/18%)] hover:-translate-y-px transition-all inline-flex items-center gap-2"
        >
          {{ actionLabel }}
        </button>
      }
    </div>
  `,
})
export class EmptyStateComponent {
  @Input() icon = 'info';
  @Input() title = '';
  @Input() message = '';
  @Input() actionLabel = '';
  @Output() actionClick = new EventEmitter<void>();
}
