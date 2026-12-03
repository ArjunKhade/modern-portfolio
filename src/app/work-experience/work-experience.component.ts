import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { SlicePipe } from '@angular/common';
import { WorkExperience } from '../models/models';
import { SpotlightDirective } from '../shared/spotlight.directive';

@Component({
  selector: 'app-work-experience',
  templateUrl: './work-experience.component.html',
  styleUrls: ['./work-experience.component.css'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [SlicePipe, SpotlightDirective]
})
export class WorkExperienceComponent {
  readonly showAllBullets = signal(false);

  readonly workExpList: WorkExperience[] = [
    {
      role: 'Software Developer',
      company: 'Aloha Technology Pvt. Ltd., Pune',
      duration: 'Jan 2023 – Present · Pune, India',
      progression: [
        { title: 'Junior Software Developer', period: 'Jan 2023 – 2024' },
        { title: 'Software Developer', period: '2024 – Present', current: true }
      ],
      metrics: [
        '35–45% Smaller Initial Bundle',
        '40% Faster Page Load & Fewer API Calls',
        '35% Fewer Production Issues',
        '25% Higher Dev Efficiency',
        'Angular v13 → v21 Migration',
        'Offline PWA & Zoneless Signals'
      ],
      description: [
        'Developed and maintained enterprise-scale Progressive Web Applications (PWA) and full-stack applications using Angular (v13–v21), TypeScript, JavaScript, HTML5, CSS3, SCSS, Angular Material, Java, Spring Boot, Spring Data JPA, and SQL.',
        'Optimized Angular application performance using lazy loading, code splitting, OnPush change detection, trackBy, and image optimization (SVG/WebP), reducing initial bundle size by 35–45% and page load time by 40%.',
        'Integrated Angular applications with Java/Spring Boot RESTful APIs using HTTP Interceptors, RxJS Observables, caching, debouncing, and throttling, reducing redundant API calls by 40% and response handling errors by 30%.',
        'Successfully migrated enterprise applications from Angular v13 to Angular v21, resolving breaking changes, upgrading dependencies, replacing deprecated APIs, and modernizing with Standalone Components, Angular Signals, Built-in Control Flow (@if, @for), and Zoneless Change Detection.',
        'Designed and developed RESTful APIs using Java and Spring Boot, implementing Controller-Service-Repository architecture, Core Java (OOP, Collections Framework, Stream API), exception handling, and Spring Data JPA database integration.',
        'Diagnosed and resolved defects across frontend, backend APIs, and database layers using Chrome DevTools performance profiling, memory leak analysis, and root-cause investigation, reducing production issues by 35%.',
        'Designed and developed reusable UI components, standalone components, custom directives, pipes, shared services, and modular frontend architecture using TypeScript, Angular Material, and Reactive Forms, improving development efficiency by 25%.',
        'Built dynamic and complex forms using Angular Reactive Forms, custom validators, conditional rendering, form arrays, and real-time validation for healthcare data management.',
        'Implemented advanced RxJS operators including switchMap, mergeMap, debounceTime, forkJoin, combineLatest, Subject, BehaviorSubject, and ReplaySubject for efficient API communication and reactive data handling.',
        'Implemented secure offline data storage and synchronization for clinical visit information, geolocation, timestamps, and staff details, ensuring reliable data synchronization after network restoration.',
        'Developed responsive, accessible, and mobile-first user interfaces using HTML5, CSS3, SCSS, Bootstrap, and Angular Material across desktop, tablet, and mobile devices.',
        'Applied component-based development principles and modern JavaScript/TypeScript concepts relevant to React.js frontend development, including reusable UI architecture and maintainable application design.',
        'Performed unit testing, participated in peer code reviews, and documented application architecture, reusable components, and APIs, improving maintainability and onboarding efficiency.',
        'Collaborated with UX/UI designers, QA engineers, backend developers, and product owners in Agile/Scrum environments, contributing to requirement analysis, sprint planning, estimation, release management, and production support.',
        'Leveraged AI-assisted development tools to accelerate frontend development, improve code quality, automate repetitive tasks, and follow modern development best practices.'
      ],
    },
  ];

  toggleBullets(): void {
    this.showAllBullets.update((v) => !v);
  }
}
