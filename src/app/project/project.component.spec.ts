import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ProjectComponent } from './project.component';

describe('ProjectComponent', () => {
  let component: ProjectComponent;
  let fixture: ComponentFixture<ProjectComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ ProjectComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ProjectComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should show the Online Food Ordering App project first with its Vercel demo link', () => {
    expect(component.projects[0]?.title).toBe('Online Food Ordering App');
    const project = component.projects.find(
      item => item.title === 'Online Food Ordering App'
    );

    expect(project?.demoUrl).toBe('https://namaste-react-woad.vercel.app/');

    const demoLink = fixture.nativeElement.querySelector(
      'a[aria-label="Live Demo link for Online Food Ordering App"]'
    ) as HTMLAnchorElement;
    expect(demoLink).toBeTruthy();
    expect(demoLink.href).toBe('https://namaste-react-woad.vercel.app/');
  });
});
