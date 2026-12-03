import { ChangeDetectionStrategy, Component, OnDestroy, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { SpotlightDirective } from '../shared/spotlight.directive';

@Component({
  selector: 'app-contact',
  templateUrl: './contact.component.html',
  styleUrls: ['./contact.component.css'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [FormsModule, SpotlightDirective]
})
export class ContactComponent implements OnDestroy {
  readonly email = 'khadearjun@gmail.com';
  readonly phone = '+91 9545176916 / 8788225355';
  readonly location = 'Pune, Maharashtra, India';

  readonly isCopied = signal(false);
  readonly isSubmitting = signal(false);
  readonly submitSuccess = signal(false);

  private copyTimeout?: ReturnType<typeof setTimeout>;
  private submitTimeout?: ReturnType<typeof setTimeout>;
  private resetTimeout?: ReturnType<typeof setTimeout>;

  formData = {
    name: '',
    email: '',
    subject: '',
    message: ''
  };

  readonly socialLinks = [
    {
      name: 'LinkedIn',
      icon: 'bxl-linkedin',
      url: 'https://www.linkedin.com/in/arjun-khade-ba825017b/',
      handle: 'arjun-khade',
      color: '#0a66c2'
    },
    {
      name: 'GitHub',
      icon: 'bxl-github',
      url: 'https://github.com/ArjunKhade',
      handle: 'ArjunKhade',
      color: '#ffffff'
    },
    {
      name: 'Gmail',
      icon: 'bxl-gmail',
      url: 'mailto:khadearjun@gmail.com',
      handle: 'khadearjun@gmail.com',
      color: '#ea4335'
    },
    {
      name: 'Instagram',
      icon: 'bxl-instagram',
      url: 'https://www.instagram.com/me_arjun_khade/',
      handle: '@me_arjun_khade',
      color: '#e1306c'
    },
    {
      name: 'YouTube',
      icon: 'bxl-youtube',
      url: 'https://www.youtube.com/@cdacengineer',
      handle: '@cdacengineer',
      color: '#ff0033'
    },
  ];

  ngOnDestroy(): void {
    if (this.copyTimeout) clearTimeout(this.copyTimeout);
    if (this.submitTimeout) clearTimeout(this.submitTimeout);
    if (this.resetTimeout) clearTimeout(this.resetTimeout);
  }

  copyEmail(): void {
    navigator.clipboard?.writeText(this.email).then(() => {
      this.isCopied.set(true);
      if (this.copyTimeout) clearTimeout(this.copyTimeout);
      this.copyTimeout = setTimeout(() => this.isCopied.set(false), 2500);
    });
  }

  sendMessage(event: Event): void {
    event.preventDefault();
    if (!this.formData.name || !this.formData.email || !this.formData.message) {
      alert('Please fill out all required fields.');
      return;
    }

    this.isSubmitting.set(true);

    this.submitTimeout = setTimeout(() => {
      this.isSubmitting.set(false);
      this.submitSuccess.set(true);
      const mailtoUrl = `mailto:${this.email}?subject=${encodeURIComponent(this.formData.subject || 'Portfolio Inquiry')}&body=${encodeURIComponent(
        `Hi Arjun,\n\nName: ${this.formData.name}\nEmail: ${this.formData.email}\n\n${this.formData.message}`
      )}`;
      window.open(mailtoUrl, '_blank');

      this.resetTimeout = setTimeout(() => {
        this.submitSuccess.set(false);
        this.formData = { name: '', email: '', subject: '', message: '' };
      }, 4000);
    }, 600);
  }

  scrollToTop(event: Event): void {
    event.preventDefault();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }
}
