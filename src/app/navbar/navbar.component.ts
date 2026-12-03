import {
  ChangeDetectionStrategy,
  Component,
  NgZone,
  OnDestroy,
  OnInit,
  computed,
  signal,
} from '@angular/core';
import { Router, RouterModule, NavigationEnd } from '@angular/router';
import { Subscription, filter } from 'rxjs';

interface PaletteAction {
  id: string;
  label: string;
  hint: string;
  icon: string;
  category: 'Navigate' | 'Pages' | 'Actions';
  run: () => void;
}

@Component({
  selector: 'app-navbar',
  templateUrl: './navbar.component.html',
  styleUrls: ['./navbar.component.css'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterModule],
})
export class NavbarComponent implements OnInit, OnDestroy {
  readonly isScrolled = signal(false);
  readonly isMobileMenuOpen = signal(false);
  readonly activeSection = signal('home');
  readonly scrollProgress = signal(0);
  readonly isPaletteOpen = signal(false);
  readonly paletteQuery = signal('');
  readonly selectedPaletteIndex = signal(0);
  readonly emailCopied = signal(false);

  readonly resumeUrl = 'assets/Arjun_Khade_Software_Developer.pdf';

  readonly navItems = [
    { label: 'Home', link: '#home' },
    { label: 'About', link: '#about' },
    { label: 'Skills', link: '#skills' },
    { label: 'Projects', link: '#projects' },
    { label: 'Experience', link: '#experience' },
    { label: 'Education', link: '#education' },
    { label: 'Contact', link: '#contact' },
  ];

  private readonly sectionIds = ['home', 'about', 'skills', 'projects', 'experience', 'education', 'contact'];
  private scrollRafId = 0;
  private intersectionObserver?: IntersectionObserver;
  private mutationObserver?: MutationObserver;
  private observedIds = new Set<string>();
  private routerSub?: Subscription;

  private readonly paletteActions: PaletteAction[] = [
    ...this.navItems.map((item) => ({
      id: `nav-${item.link.substring(1)}`,
      label: `Go to ${item.label}`,
      hint: item.link,
      icon: 'bx-hash',
      category: 'Navigate' as const,
      run: () => this.scrollToSection(item.link),
    })),
    {
      id: 'page-upskill',
      label: 'Open Technical Upskill Hub',
      hint: '/upskill',
      icon: 'bx-book-reader',
      category: 'Pages',
      run: () => this.router.navigate(['/upskill']),
    },
    {
      id: 'page-resume',
      label: 'Open ATS Resume Builder',
      hint: '/resume-builder',
      icon: 'bx-file',
      category: 'Pages',
      run: () => this.router.navigate(['/resume-builder']),
    },
    {
      id: 'action-copy-email',
      label: 'Copy Email (khadearjun@gmail.com)',
      hint: 'Clipboard',
      icon: 'bx-copy',
      category: 'Actions',
      run: () => this.copyEmail(),
    },
    {
      id: 'action-download-resume',
      label: 'Download Resume PDF',
      hint: 'PDF',
      icon: 'bx-download',
      category: 'Actions',
      run: () => this.triggerResumeDownload(),
    },
  ];

  readonly filteredPaletteActions = computed(() => {
    const q = this.paletteQuery().trim().toLowerCase();
    if (!q) return this.paletteActions;
    return this.paletteActions.filter(
      (a) =>
        a.label.toLowerCase().includes(q) ||
        a.category.toLowerCase().includes(q) ||
        a.hint.toLowerCase().includes(q)
    );
  });

  private readonly onScrollBound = () => this.scheduleScrollUpdate();
  private readonly onKeyDownBound = (e: KeyboardEvent) => this.handleGlobalKeyDown(e);

  constructor(private ngZone: NgZone, public router: Router) {}

  ngOnInit(): void {
    if (typeof window === 'undefined') return;

    this.ngZone.runOutsideAngular(() => {
      window.addEventListener('scroll', this.onScrollBound, { passive: true });
      window.addEventListener('keydown', this.onKeyDownBound);
    });

    this.setupSectionObserver();

    this.routerSub = this.router.events
      .pipe(filter((evt): evt is NavigationEnd => evt instanceof NavigationEnd))
      .subscribe(() => {
        if (this.isUpskillActive() || this.isResumeBuilderActive()) {
          this.activeSection.set('');
        } else {
          this.observedIds.clear();
          setTimeout(() => this.observeAvailableSections(), 100);
        }
      });
  }

  ngOnDestroy(): void {
    if (typeof window !== 'undefined') {
      window.removeEventListener('scroll', this.onScrollBound);
      window.removeEventListener('keydown', this.onKeyDownBound);
    }
    if (this.scrollRafId) {
      cancelAnimationFrame(this.scrollRafId);
    }
    this.intersectionObserver?.disconnect();
    this.mutationObserver?.disconnect();
    this.routerSub?.unsubscribe();
  }

  private scheduleScrollUpdate(): void {
    if (this.scrollRafId) return;
    this.scrollRafId = requestAnimationFrame(() => {
      this.scrollRafId = 0;
      const scrollY = window.scrollY || 0;
      const scrolled = scrollY > 40;
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      const progress = docHeight > 0 ? Math.min(100, Math.max(0, (scrollY / docHeight) * 100)) : 0;

      if (this.isScrolled() !== scrolled || Math.abs(this.scrollProgress() - progress) >= 0.5) {
        this.ngZone.run(() => {
          this.isScrolled.set(scrolled);
          this.scrollProgress.set(Math.round(progress * 10) / 10);
        });
      }
    });
  }

  private setupSectionObserver(): void {
    if (typeof IntersectionObserver === 'undefined') return;

    this.intersectionObserver = new IntersectionObserver(
      (entries) => {
        if (this.isUpskillActive() || this.isResumeBuilderActive()) return;
        for (const entry of entries) {
          if (entry.isIntersecting && entry.target.id) {
            this.ngZone.run(() => this.activeSection.set(entry.target.id));
          }
        }
      },
      { rootMargin: '-35% 0px -55% 0px', threshold: 0 }
    );

    this.observeAvailableSections();

    if (typeof MutationObserver !== 'undefined') {
      this.mutationObserver = new MutationObserver(() => {
        this.observeAvailableSections();
        if (this.observedIds.size >= this.sectionIds.length) {
          this.mutationObserver?.disconnect();
        }
      });
      this.mutationObserver.observe(document.body, { childList: true, subtree: true });
    }
  }

  private observeAvailableSections(): void {
    if (!this.intersectionObserver) return;
    for (const id of this.sectionIds) {
      if (this.observedIds.has(id)) continue;
      const el = document.getElementById(id);
      if (el) {
        this.intersectionObserver.observe(el);
        this.observedIds.add(id);
      }
    }
  }

  private handleGlobalKeyDown(e: KeyboardEvent): void {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      this.ngZone.run(() => {
        if (this.isPaletteOpen()) {
          this.closePalette();
        } else {
          this.openPalette();
        }
      });
      return;
    }

    if (!this.isPaletteOpen()) return;

    if (e.key === 'Escape') {
      e.preventDefault();
      this.ngZone.run(() => this.closePalette());
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      const len = this.filteredPaletteActions().length;
      if (len > 0) {
        this.ngZone.run(() =>
          this.selectedPaletteIndex.set((this.selectedPaletteIndex() + 1) % len)
        );
      }
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      const len = this.filteredPaletteActions().length;
      if (len > 0) {
        this.ngZone.run(() =>
          this.selectedPaletteIndex.set((this.selectedPaletteIndex() - 1 + len) % len)
        );
      }
    } else if (e.key === 'Enter') {
      const actions = this.filteredPaletteActions();
      const action = actions[this.selectedPaletteIndex()];
      if (action) {
        e.preventDefault();
        this.ngZone.run(() => this.executePaletteAction(action));
      }
    }
  }

  openPalette(): void {
    this.isPaletteOpen.set(true);
    this.paletteQuery.set('');
    this.selectedPaletteIndex.set(0);
    this.closeMobileMenu();
    setTimeout(() => {
      document.getElementById('cmd-palette-input')?.focus();
    }, 20);
  }

  closePalette(): void {
    this.isPaletteOpen.set(false);
  }

  onPaletteQueryChange(value: string): void {
    this.paletteQuery.set(value);
    this.selectedPaletteIndex.set(0);
  }

  executePaletteAction(action: PaletteAction): void {
    this.closePalette();
    action.run();
  }

  private copyEmail(): void {
    navigator.clipboard?.writeText('khadearjun@gmail.com').then(() => {
      this.emailCopied.set(true);
      setTimeout(() => this.emailCopied.set(false), 2500);
    });
  }

  private triggerResumeDownload(): void {
    const link = document.createElement('a');
    link.href = this.resumeUrl;
    link.download = 'ArjunKhade_Resume.pdf';
    link.click();
  }

  isUpskillActive(): boolean {
    return this.router.url.startsWith('/upskill');
  }

  isResumeBuilderActive(): boolean {
    return this.router.url.startsWith('/resume-builder');
  }

  toggleMobileMenu(): void {
    this.isMobileMenuOpen.update((v) => !v);
  }

  closeMobileMenu(): void {
    this.isMobileMenuOpen.set(false);
  }

  onUpskillClick(): void {
    this.closeMobileMenu();
    this.router.navigate(['/upskill']);
  }

  onResumeBuilderClick(): void {
    this.closeMobileMenu();
    this.router.navigate(['/resume-builder']);
  }

  scrollToSection(sectionId: string, event?: Event): void {
    event?.preventDefault();
    this.closeMobileMenu();
    const cleanId = sectionId.replace('#', '');

    if (this.router.url !== '/' && !this.router.url.startsWith('/#')) {
      this.router.navigate(['/'], { fragment: cleanId }).then(() => {
        setTimeout(() => {
          const element = document.getElementById(cleanId);
          if (element) {
            element.scrollIntoView({ behavior: 'smooth' });
          } else {
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }
        }, 150);
      });
      return;
    }

    const element = document.getElementById(cleanId);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }
}
