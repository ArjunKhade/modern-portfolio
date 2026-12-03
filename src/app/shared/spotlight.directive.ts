import { Directive, ElementRef, HostBinding, NgZone, OnDestroy, OnInit } from '@angular/core';

@Directive({
  selector: '[appSpotlight]',
  standalone: true,
})
export class SpotlightDirective implements OnInit, OnDestroy {
  @HostBinding('class.spotlight-card') readonly spotlightClass = true;
  private cleanup?: () => void;

  constructor(private el: ElementRef<HTMLElement>, private ngZone: NgZone) {}

  ngOnInit(): void {
    if (typeof window === 'undefined') return;
    if (window.matchMedia?.('(pointer: coarse)').matches) return;

    this.ngZone.runOutsideAngular(() => {
      const node = this.el.nativeElement;
      const onPointerMove = (e: PointerEvent) => {
        const rect = node.getBoundingClientRect();
        node.style.setProperty('--mouse-x', `${e.clientX - rect.left}px`);
        node.style.setProperty('--mouse-y', `${e.clientY - rect.top}px`);
      };
      node.addEventListener('pointermove', onPointerMove, { passive: true });
      this.cleanup = () => node.removeEventListener('pointermove', onPointerMove);
    });
  }

  ngOnDestroy(): void {
    this.cleanup?.();
  }
}
