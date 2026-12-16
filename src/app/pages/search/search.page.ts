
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
import { NewsService } from '../../services/news';
import { BottomNavComponent } from '../../components/bottom-nav/bottom-nav.component';

@Component({
  selector: 'app-search',
  templateUrl: './search.page.html',
  styleUrls: ['./search.page.scss'],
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
export class SearchPage {
  private readonly newsService = inject(NewsService);
  private readonly router = inject(Router);

  articles = signal<Article[]>([]);
  loading = signal(false);
  error = signal('');
  searched = signal(false);

  async search(value: string): Promise<void> {
    if (this.loading()) {
      return;
    }

    const query = value.trim();

    this.error.set('');
    this.articles.set([]);
    this.searched.set(false);

    if (query.length < 2) {
      this.error.set('Введіть щонайменше 2 символи.');
      return;
    }

    this.loading.set(true);

    try {
      const results = await this.newsService.searchNews(query);

      this.articles.set(results);
      this.searched.set(true);
    } catch (error) {
  this.error.set(
    error instanceof Error
      ? error.message
      : 'Виникла невідома помилка.',
  );
} finally {
      this.loading.set(false);
    }
  }

  openArticle(article: Article): void {
    void this.router.navigate(['/article'], {
      state: { article },
    });
  }

  hideBrokenImage(event: Event): void {
    const image = event.target as HTMLImageElement;
    image.style.display = 'none';
  }
}
