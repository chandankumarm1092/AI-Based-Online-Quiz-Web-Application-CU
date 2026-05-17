import { NgFor } from "@angular/common";
import { Component, input } from "@angular/core";

type AuthShowcaseCard = {
  title: string;
  text: string;
};

@Component({
  selector: "app-auth-showcase",
  standalone: true,
  imports: [NgFor],
  template: `
    <aside class="auth-showcase">
      <div class="auth-showcase-copy">
        <span class="badge auth-showcase-badge">{{ badge() }}</span>
        <h1>{{ title() }}</h1>
        <p>{{ description() }}</p>
      </div>

      <div class="auth-pill-row">
        <span class="auth-pill" *ngFor="let pill of pills()">{{ pill }}</span>
      </div>

      <div class="auth-visual" aria-hidden="true">
        <div class="auth-visual-chip auth-visual-chip--teacher">
          <strong>Teacher</strong>
          <span>Creates adaptive paths</span>
        </div>

        <div class="auth-visual-chip auth-visual-chip--student">
          <strong>Student</strong>
          <span>Learns at the right pace</span>
        </div>

        <svg class="auth-illustration" viewBox="0 0 620 420" role="presentation">
          <defs>
            <linearGradient id="boardGlow" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stop-color="#fff6ea" />
              <stop offset="100%" stop-color="#ffd6ab" />
            </linearGradient>
            <linearGradient id="accentSurface" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stop-color="#ffbf74" />
              <stop offset="100%" stop-color="#d96c06" />
            </linearGradient>
          </defs>

          <rect x="0" y="0" width="620" height="420" rx="42" fill="rgba(255, 248, 239, 0.08)" />

          <g transform="translate(56 34)">
            <rect x="222" y="12" width="274" height="164" rx="28" fill="url(#boardGlow)" stroke="rgba(255,255,255,0.4)" />
            <rect x="246" y="44" width="94" height="12" rx="6" fill="#17324d" opacity="0.18" />
            <rect x="246" y="76" width="210" height="12" rx="6" fill="#17324d" opacity="0.08" />
            <rect x="246" y="98" width="184" height="12" rx="6" fill="#17324d" opacity="0.08" />
            <rect x="246" y="120" width="154" height="12" rx="6" fill="#17324d" opacity="0.08" />
            <path d="M260 146 C300 110 328 126 364 86 S438 78 464 46" fill="none" stroke="#d96c06" stroke-width="10" stroke-linecap="round" />
            <circle cx="260" cy="146" r="8" fill="#17324d" />
            <circle cx="364" cy="86" r="8" fill="#17324d" />
            <circle cx="464" cy="46" r="8" fill="#17324d" />
          </g>

          <g transform="translate(80 150)">
            <ellipse cx="124" cy="196" rx="122" ry="30" fill="rgba(23, 50, 77, 0.12)" />
            <ellipse cx="372" cy="196" rx="122" ry="30" fill="rgba(23, 50, 77, 0.12)" />

            <g transform="translate(28 30)">
              <rect x="0" y="60" width="138" height="84" rx="24" fill="#fffaf3" opacity="0.94" />
              <rect x="24" y="84" width="92" height="44" rx="12" fill="#dce8f7" />
              <circle cx="72" cy="22" r="28" fill="#ffd8b5" />
              <path d="M48 18 C56 -8 90 -10 100 18 L100 32 L48 32 Z" fill="#17324d" />
              <path d="M28 124 C34 78 54 56 88 56 C118 56 140 76 146 124 L146 168 L28 168 Z" fill="#f8a64b" />
              <rect x="76" y="78" width="28" height="54" rx="14" fill="#ffd8b5" />
            </g>

            <g transform="translate(290 12)">
              <circle cx="70" cy="34" r="30" fill="#ffd8b5" />
              <path d="M46 30 C50 2 90 -2 98 30 L98 44 L46 44 Z" fill="#17324d" />
              <path d="M18 136 C24 74 50 48 88 48 C126 48 152 76 158 136 L158 194 L18 194 Z" fill="#fff4df" />
              <rect x="54" y="114" width="86" height="18" rx="9" fill="#17324d" opacity="0.1" />
              <rect x="112" y="88" width="98" height="16" rx="8" transform="rotate(-20 112 88)" fill="url(#accentSurface)" />
              <circle cx="210" cy="72" r="12" fill="#fff4df" stroke="#17324d" stroke-width="4" />
              <path d="M146 116 C178 98 196 84 214 72" fill="none" stroke="#ffd8b5" stroke-width="18" stroke-linecap="round" />
            </g>
          </g>
        </svg>
      </div>

      <div class="auth-feature-grid">
        <article class="auth-feature-card" *ngFor="let card of cards()">
          <strong>{{ card.title }}</strong>
          <p>{{ card.text }}</p>
        </article>
      </div>
    </aside>
  `
})
export class AuthShowcaseComponent {
  readonly badge = input("");
  readonly title = input("");
  readonly description = input("");
  readonly pills = input<string[]>([]);
  readonly cards = input<AuthShowcaseCard[]>([]);
}
