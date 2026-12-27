import { Component, signal } from '@angular/core';
import { PRIVACY_CONTENT, PrivacyLang } from './privacy-content';

/** Public privacy policy, linked from the app stores and from the app itself. */
@Component({
  selector: 'app-privacy',
  standalone: true,
  template: `
    <article [attr.lang]="lang()">
      <nav aria-label="Language">
        <button type="button" [attr.aria-pressed]="lang() === 'en'" (click)="lang.set('en')">English</button>
        <button type="button" [attr.aria-pressed]="lang() === 'pt-BR'" (click)="lang.set('pt-BR')">Português</button>
      </nav>

      @let doc = content[lang()];
      <h1>{{ doc.title }}</h1>
      <p class="updated">{{ doc.updated }}</p>
      @for (paragraph of doc.intro; track paragraph) {
        <p>{{ paragraph }}</p>
      }

      @for (section of doc.sections; track section.heading) {
        <h2>{{ section.heading }}</h2>
        @for (paragraph of section.paragraphs ?? []; track paragraph) {
          <p>{{ paragraph }}</p>
        }
        @if (section.items) {
          <ul>
            @for (item of section.items; track item) {
              <li>{{ item }}</li>
            }
          </ul>
        }
        @for (link of section.links ?? []; track link.url) {
          <p><a [href]="link.url" target="_blank" rel="noopener">{{ link.label }}</a></p>
        }
      }
    </article>
  `,
  styles: [`
    :host { display: block; min-height: 100vh; }
    article { max-width: 70ch; margin: 0 auto; padding: 3rem 1.25rem 5rem; line-height: 1.7; }
    nav { display: flex; gap: .5rem; justify-content: flex-end; }
    button {
      background: transparent; color: var(--text-secondary); border: 1px solid var(--outline);
      border-radius: var(--radius-default); padding: .35rem .75rem; cursor: pointer; font: inherit;
    }
    button[aria-pressed='true'] { color: var(--on-primary); background: var(--primary-color); }
    h1 { font-size: 2rem; margin: 2rem 0 .25rem; }
    h2 { font-size: 1.2rem; margin: 2.25rem 0 .75rem; }
    p { margin-bottom: .9rem; }
    ul { margin: 0 0 .9rem 1.25rem; }
    li { margin-bottom: .4rem; }
    a { color: var(--primary-color); overflow-wrap: anywhere; }
    .updated { color: var(--text-secondary); }
  `],
})
export class Privacy {
  readonly content = PRIVACY_CONTENT;
  readonly lang = signal<PrivacyLang>(navigator.language.startsWith('pt') ? 'pt-BR' : 'en');
}
