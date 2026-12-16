
import { Injectable, signal } from '@angular/core';
import { Preferences } from '@capacitor/preferences';

export type AppTheme = 'light' | 'dark';

@Injectable({
  providedIn: 'root',
})
export class ThemeService {
  private readonly storageKey = 'newsfeed_theme';

  private readonly currentTheme = signal<AppTheme>('light');

  readonly theme = this.currentTheme.asReadonly();
  readonly busy = signal(false);

  private initialization?: Promise<void>;

  init(): Promise<void> {
    return this.initialization ??= this.load().catch((error) => {
      this.initialization = undefined;
      throw error;
    });
  }

  private async load(): Promise<void> {
    const { value } = await Preferences.get({
      key: this.storageKey,
    });

    this.applyTheme(value === 'dark' ? 'dark' : 'light');
  }

  async setTheme(theme: AppTheme): Promise<void> {
    if (this.busy()) {
      return;
    }

    this.busy.set(true);

    try {
      await this.init();

      await Preferences.set({
        key: this.storageKey,
        value: theme,
      });

      this.applyTheme(theme);
    } finally {
      this.busy.set(false);
    }
  }

  private applyTheme(theme: AppTheme): void {
    this.currentTheme.set(theme);

    document.documentElement.classList.toggle(
      'news-dark',
      theme === 'dark',
    );
  }
}
