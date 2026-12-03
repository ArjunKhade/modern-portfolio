import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  NgZone,
  OnDestroy,
  OnInit,
  ViewChild,
  signal,
} from '@angular/core';

@Component({
  selector: 'app-baner',
  templateUrl: './baner.component.html',
  styleUrls: ['./baner.component.css'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class BanerComponent implements OnInit, OnDestroy {
  @ViewChild('cyberCanvas', { static: true }) canvasRef!: ElementRef<HTMLCanvasElement>;
  @ViewChild('heroHost', { static: true }) heroHostRef!: ElementRef<HTMLElement>;
  @ViewChild('profileCard', { static: true }) profileCardRef!: ElementRef<HTMLElement>;

  readonly resumeUrl = 'assets/Arjun_Khade_Software_Developer.pdf';
  readonly roles: string[] = [
    'Full Stack Software Developer',
    'Open Source npm Contributor',
    'Java & Spring Boot Engineer',
    'Angular & Frontend Specialist',
    'AI Solutions & Kafka Architect',
  ];

  readonly displayedRole = signal('');
  private currentRoleIndex = 0;
  private typingTimer?: ReturnType<typeof setTimeout>;
  private initCanvasTimer?: ReturnType<typeof setTimeout>;
  private animFrameId = 0;
  private isHeroVisible = true;
  private heroObserver?: IntersectionObserver;
  private cleanupListeners: Array<() => void> = [];

  constructor(private ngZone: NgZone) {}

  ngOnInit(): void {
    this.startRoleTypingAnimation();
    this.initCyberCanvasAnimation();
    this.initProfileTilt();
  }

  ngOnDestroy(): void {
    if (this.typingTimer) clearTimeout(this.typingTimer);
    if (this.initCanvasTimer) clearTimeout(this.initCanvasTimer);
    if (this.animFrameId) cancelAnimationFrame(this.animFrameId);
    this.heroObserver?.disconnect();
    for (const cleanup of this.cleanupListeners) {
      cleanup();
    }
    this.cleanupListeners = [];
  }

  private startRoleTypingAnimation(): void {
    let charIndex = 0;
    let isDeleting = false;

    const tick = () => {
      const currentRole = this.roles[this.currentRoleIndex];

      if (isDeleting) {
        this.displayedRole.set(currentRole.substring(0, charIndex--));
        if (charIndex < 0) {
          isDeleting = false;
          this.currentRoleIndex = (this.currentRoleIndex + 1) % this.roles.length;
          this.typingTimer = setTimeout(tick, 400);
          return;
        }
      } else {
        this.displayedRole.set(currentRole.substring(0, charIndex++));
        if (charIndex > currentRole.length) {
          isDeleting = true;
          this.typingTimer = setTimeout(tick, 2200);
          return;
        }
      }

      const speed = isDeleting ? 45 : 90;
      this.typingTimer = setTimeout(tick, speed);
    };

    tick();
  }

  private initProfileTilt(): void {
    if (typeof window === 'undefined') return;
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
    if (window.matchMedia?.('(pointer: coarse)').matches) return;

    const card = this.profileCardRef?.nativeElement;
    if (!card) return;

    this.ngZone.runOutsideAngular(() => {
      let tiltRaf = 0;

      const onMove = (e: PointerEvent) => {
        if (tiltRaf) return;
        tiltRaf = requestAnimationFrame(() => {
          tiltRaf = 0;
          const rect = card.getBoundingClientRect();
          const x = (e.clientX - rect.left) / rect.width - 0.5;
          const y = (e.clientY - rect.top) / rect.height - 0.5;
          card.style.setProperty('--tilt-x', `${(-y * 10).toFixed(2)}deg`);
          card.style.setProperty('--tilt-y', `${(x * 10).toFixed(2)}deg`);
        });
      };

      const onLeave = () => {
        card.style.setProperty('--tilt-x', '0deg');
        card.style.setProperty('--tilt-y', '0deg');
      };

      card.addEventListener('pointermove', onMove, { passive: true });
      card.addEventListener('pointerleave', onLeave, { passive: true });
      this.cleanupListeners.push(() => {
        card.removeEventListener('pointermove', onMove);
        card.removeEventListener('pointerleave', onLeave);
        if (tiltRaf) cancelAnimationFrame(tiltRaf);
      });
    });
  }

  private initCyberCanvasAnimation(): void {
    if (typeof window === 'undefined') return;
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;

    this.ngZone.runOutsideAngular(() => {
      // Delay canvas loop slightly to keep main thread free for FCP & LCP
      this.initCanvasTimer = setTimeout(() => {
        const canvas = this.canvasRef?.nativeElement;
        if (!canvas || typeof canvas.getContext !== 'function') return;

        let ctx: CanvasRenderingContext2D | null = null;
        try {
          ctx = canvas.getContext('2d', { alpha: true });
        } catch {
          return;
        }
        if (!ctx) return;

        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        let width = canvas.parentElement?.clientWidth || window.innerWidth;
        let height = canvas.parentElement?.clientHeight || window.innerHeight;

        const resizeCanvas = () => {
          if (!canvas.parentElement) return;
          width = canvas.parentElement.clientWidth || window.innerWidth;
          height = canvas.parentElement.clientHeight || window.innerHeight;
          canvas.width = Math.floor(width * dpr);
          canvas.height = Math.floor(height * dpr);
          ctx?.setTransform(dpr, 0, 0, dpr, 0, 0);
        };
        resizeCanvas();

        window.addEventListener('resize', resizeCanvas, { passive: true });
        this.cleanupListeners.push(() => window.removeEventListener('resize', resizeCanvas));

        const pointer = { x: -9999, y: -9999, active: false };
        const host = this.heroHostRef?.nativeElement;
        if (host) {
          const onPointerMove = (e: PointerEvent) => {
            const rect = host.getBoundingClientRect();
            pointer.x = e.clientX - rect.left;
            pointer.y = e.clientY - rect.top;
            pointer.active = true;
          };
          const onPointerLeave = () => {
            pointer.active = false;
          };
          host.addEventListener('pointermove', onPointerMove, { passive: true });
          host.addEventListener('pointerleave', onPointerLeave, { passive: true });
          this.cleanupListeners.push(() => {
            host.removeEventListener('pointermove', onPointerMove);
            host.removeEventListener('pointerleave', onPointerLeave);
          });
        }

        const isMobile = width < 768;
        const particleCount = isMobile ? 18 : Math.min(Math.floor((width * height) / 24000), 38);
        const maxDistSq = 115 * 115;
        const pointerDistSq = 150 * 150;
        const colors = ['#00f5a0', '#00d2ff', '#a855f7'];

        const particles = Array.from({ length: particleCount }, (_, i) => ({
          x: Math.random() * width,
          y: Math.random() * height,
          vx: (Math.random() - 0.5) * 0.55,
          vy: (Math.random() - 0.5) * 0.55,
          radius: Math.random() * 1.5 + 1,
          color: colors[i % colors.length],
        }));

        const animate = () => {
          if (!this.isHeroVisible || document.hidden) {
            this.animFrameId = 0;
            return;
          }

          ctx!.clearRect(0, 0, width, height);

          for (let i = 0; i < particles.length; i++) {
            const pi = particles[i];
            for (let j = i + 1; j < particles.length; j++) {
              const pj = particles[j];
              const dx = pi.x - pj.x;
              const dy = pi.y - pj.y;
              const distSq = dx * dx + dy * dy;

              if (distSq < maxDistSq) {
                const alpha = (1 - distSq / maxDistSq) * 0.22;
                ctx!.beginPath();
                ctx!.strokeStyle = `rgba(0, 245, 160, ${alpha})`;
                ctx!.lineWidth = 0.75;
                ctx!.moveTo(pi.x, pi.y);
                ctx!.lineTo(pj.x, pj.y);
                ctx!.stroke();
              }
            }

            if (pointer.active) {
              const pdx = pi.x - pointer.x;
              const pdy = pi.y - pointer.y;
              const pDistSq = pdx * pdx + pdy * pdy;
              if (pDistSq < pointerDistSq) {
                const alpha = (1 - pDistSq / pointerDistSq) * 0.4;
                ctx!.beginPath();
                ctx!.strokeStyle = `rgba(0, 210, 255, ${alpha})`;
                ctx!.lineWidth = 1;
                ctx!.moveTo(pi.x, pi.y);
                ctx!.lineTo(pointer.x, pointer.y);
                ctx!.stroke();
              }
            }
          }

          for (const p of particles) {
            p.x += p.vx;
            p.y += p.vy;

            if (p.x < 0) p.x = width;
            if (p.x > width) p.x = 0;
            if (p.y < 0) p.y = height;
            if (p.y > height) p.y = 0;

            ctx!.beginPath();
            ctx!.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
            ctx!.fillStyle = p.color;
            ctx!.fill();
          }

          this.animFrameId = requestAnimationFrame(animate);
        };

        const startLoop = () => {
          if (!this.animFrameId && this.isHeroVisible && !document.hidden) {
            this.animFrameId = requestAnimationFrame(animate);
          }
        };

        if (typeof IntersectionObserver !== 'undefined' && host) {
          this.heroObserver = new IntersectionObserver(
            (entries) => {
              this.isHeroVisible = entries[0]?.isIntersecting ?? true;
              if (this.isHeroVisible) startLoop();
            },
            { threshold: 0.05 }
          );
          this.heroObserver.observe(host);
        }

        const onVisibilityChange = () => {
          if (!document.hidden) startLoop();
        };
        document.addEventListener('visibilitychange', onVisibilityChange);
        this.cleanupListeners.push(() =>
          document.removeEventListener('visibilitychange', onVisibilityChange)
        );

        startLoop();
      }, 350);
    });
  }

  scrollToSection(sectionId: string, event?: Event): void {
    event?.preventDefault();
    const cleanId = sectionId.replace('#', '');
    const element = document.getElementById(cleanId);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
  }
}
