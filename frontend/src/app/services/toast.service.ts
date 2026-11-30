import { Injectable, signal } from '@angular/core';

export interface ToastMessage {
  text: string;
  type: 'success' | 'error' | 'info';
}

@Injectable({
  providedIn: 'root',
})
export class ToastService {
  toast = signal<ToastMessage | null>(null);
  private timeoutId?: ReturnType<typeof setTimeout>;

  show(text: string, type: 'success' | 'error' | 'info' = 'success'): void {
    this.toast.set({ text, type });
    if (this.timeoutId) {
      clearTimeout(this.timeoutId);
    }
    this.timeoutId = setTimeout(() => {
      this.toast.set(null);
    }, 3200);
  }

  dismiss(): void {
    this.toast.set(null);
  }
}
