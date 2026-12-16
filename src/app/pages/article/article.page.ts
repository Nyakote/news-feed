
import { Component, inject, signal } from '@angular/core';
import { DatePipe, Location } from '@angular/common';
import { Router } from '@angular/router';
import { FavoritesService } from '../../services/favorites';

import {
  IonHeader,
  IonToolbar,
  IonTitle,
  IonContent,
  IonButton,
  IonButtons,
  IonBackButton,
} from '@ionic/angular';

import { Browser } from '@capacitor/browser';
import { Article } from '../../models/article.model';

@Component({
  selector: 'app-article',
  templateUrl: './article.page.html',
  styleUrls: ['./article.page.scss'],
  standalone: true,
  imports: [
    IonHeader,
    IonToolbar,
    IonTitle,
    IonContent,
    IonButton,
    IonButtons,
    IonBackButton,
    DatePipe,
  ],
})
export class ArticlePage {
  private readonly router = inject(Router);
  private readonly location = inject(Location);
  readonly favoritesService = inject(FavoritesService);

  article = signal<Article | null>(null);
  error = signal('');

  ionViewWillEnter(): void {
    const navigation = this.router.currentNavigation();

    const state = (
      navigation?.extras.state ??
      this.location.getState()
    ) as { article?: Article } | null;

    this.article.set(state?.article ?? null);
    this.error.set('');
    void this.favoritesService.init().catch(() => {
    this.error.set('Не вдалося завантажити обране.');
});
  }

  async openFullArticle(): Promise<void> {
    const article = this.article();

    if (!article) {
      return;
    }

    this.error.set('');

    try {
      const url = new URL(article.url);

      if (!['https:', 'http:'].includes(url.protocol)) {
        throw new Error('Некоректне посилання');
      }

      await Browser.open({ url: url.href });
    } catch {
      this.error.set('Не вдалося відкрити повну статтю.');
    }
  }

  goHome(): void {
    void this.router.navigate(['/home']);
  }

  hideBrokenImage(event: Event): void {
    const image = event.target as HTMLImageElement;
    image.style.display = 'none';
  }

  isFavorite(): boolean {
  const article = this.article();

  return article
    ? this.favoritesService.isSaved(article)
    : false;
}

async toggleFavorite(): Promise<void> {
  const article = this.article();

  if (!article) {
    return;
  }

  this.error.set('');

  try {
    await this.favoritesService.toggle(article);
  } catch {
    this.error.set('Не вдалося зберегти зміни в обраному.');
  }
}
}
