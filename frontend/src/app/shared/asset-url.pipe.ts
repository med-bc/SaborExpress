import { DOCUMENT } from '@angular/common';
import { Pipe, PipeTransform, inject } from '@angular/core';

@Pipe({
  name: 'assetUrl',
  standalone: true,
})
export class AssetUrlPipe implements PipeTransform {
  private readonly document = inject(DOCUMENT);

  transform(path: string): string {
    const base = new URL(this.document.baseURI);
    const resolved = new URL(path, base);

    if (resolved.origin !== base.origin || resolved.pathname.startsWith(base.pathname)) {
      return resolved.href;
    }

    return new URL(path.replace(/^\/+/, ''), base).href;
  }
}
