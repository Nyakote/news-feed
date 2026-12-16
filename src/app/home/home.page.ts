
import { Component, OnInit, inject, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { BottomNavComponent } from '../components/bottom-nav/bottom-nav.component';
import { IonFooter } from '@ionic/angular';

import {
  IonHeader,
  IonToolbar,
  IonTitle,
  IonContent,
  IonButton,
  IonSpinner,
} from '@ionic/angular';

import { Router } from '@angular/router';

import { Article, NewsCategory } from '../models/article.model';
import { NewsService } from '../services/news';

@Component({
  selector: 'app-home',
  templateUrl: 'home.page.html',
  styleUrls: ['home.page.scss'],
  standalone: true,
  imports: [
    IonHeader,
    IonToolbar,
    IonTitle,
    IonContent,
    IonButton,
    IonSpinner,
    DatePipe,
    IonFooter,
    BottomNavComponent,
  ],
})
export class HomePage implements OnInit {
  private readonly newsService = inject(NewsService);
  private readonly router = inject(Router);

  articles = signal<Article[]>([]);
  selectedCategory = signal('');
  loading = signal(false);
  error = signal('');

  categories: NewsCategory[] = [
    { id: '', name: 'Усі' },
    { id: 'general', name: 'Загальні' },
    { id: 'business', name: 'Бізнес' },
    { id: 'technology', name: 'Технології' },
    { id: 'sports', name: 'Спорт' },
    { id: 'health', name: "Здоров'я" },
    { id: 'science', name: 'Наука' },
    { id: 'entertainment', name: 'Розваги' },
  ];

  ngOnInit(): void {
    void this.loadNews();
  }

  async loadNews(): Promise<void> {
    if (this.loading()) {
      return;
    }

    this.loading.set(true);
    this.error.set('');
    this.articles.set([]);

    try {
      const articles = await this.newsService.getNews(
        this.selectedCategory(),
      );

      this.articles.set(articles);
    } catch {
      this.error.set(
        'Не вдалося завантажити новини. Перевірте підключення до інтернету та роботу сервера.',
      );
    } finally {
      this.loading.set(false);
    }
  }

  selectCategory(category: string): void {
    if (this.loading() || category === this.selectedCategory()) {
      return;
    }

    this.selectedCategory.set(category);
    void this.loadNews();
  }

  async openArticle(article: Article): Promise<void> {
  await this.router.navigate(['/article'], {
    state: {
      article: article,
    },
  });
}

  hideBrokenImage(event: Event): void {
    const image = event.target as HTMLImageElement;
    image.style.display = 'none';
  }
}


