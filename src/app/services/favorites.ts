
import { Injectable, signal } from '@angular/core';
import { Preferences } from '@capacitor/preferences';
import { Article } from '../models/article.model';

@Injectable({
  providedIn: 'root',
})
export class FavoritesService {
  private readonly storageKey = 'newsfeed_favorites';

  private readonly savedArticles = signal<Article[]>([]);

  readonly favorites = this.savedArticles.asReadonly();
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

    this.savedArticles.set(value ? JSON.parse(value) : []);
  }

  isSaved(article: Article): boolean {
    return this.favorites().some(
      (item) => item.url === article.url,
    );
  }

  async toggle(article: Article): Promise<void> {
    if (this.busy()) {
      return;
    }

    this.busy.set(true);

    try {
      await this.init();

      const updated = this.isSaved(article)
        ? this.favorites().filter((item) => item.url !== article.url)
        : [article, ...this.favorites()];

      await Preferences.set({
        key: this.storageKey,
        value: JSON.stringify(updated),
      });

      this.savedArticles.set(updated);
    } finally {
      this.busy.set(false);
    }
  }
}
