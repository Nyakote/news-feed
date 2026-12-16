
import { Component, inject, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { Router } from '@angular/router';

import {
  IonHeader,
  IonToolbar,
  IonTitle,
  IonContent,
  IonButton,
  IonFooter,
  IonSpinner,
} from '@ionic/angular';

import { Article } from '../../models/article.model';
import { FavoritesService } from '../../services/favorites';
import { BottomNavComponent } from '../../components/bottom-nav/bottom-nav.component';

@Component({
  selector: 'app-favorites',
  templateUrl: './favorites.page.html',
  styleUrls: ['./favorites.page.scss'],
  standalone: true,
  imports: [
    IonHeader,
    IonToolbar,
    IonTitle,
    IonContent,
    IonButton,
    IonFooter,
    IonSpinner,
    BottomNavComponent,
    DatePipe,
  ],
})
export class FavoritesPage {
  private readonly router = inject(Router);
  readonly favoritesService = inject(FavoritesService);

  readonly articles = this.favoritesService.favorites;
  loading = signal(false);
  error = signal('');

  ionViewWillEnter(): void {
    void this.loadFavorites();
  }

  async loadFavorites(): Promise<void> {
    this.loading.set(true);
    this.error.set('');

    try {
      await this.favoritesService.init();
    } catch {
      this.error.set('Не вдалося завантажити обране.');
    } finally {
      this.loading.set(false);
    }
  }

  async removeArticle(article: Article): Promise<void> {
    this.error.set('');

    try {
      if (this.favoritesService.isSaved(article)) {
        await this.favoritesService.toggle(article);
      }
    } catch {
      this.error.set('Не вдалося видалити новину.');
    }
  }

  openArticle(article: Article): void {
    void this.router.navigate(['/article'], {
      state: { article },
    });
  }

  goHome(): void {
    void this.router.navigate(['/home']);
  }

  hideBrokenImage(event: Event): void {
    const image = event.target as HTMLImageElement;
    image.style.display = 'none';
  }
}
