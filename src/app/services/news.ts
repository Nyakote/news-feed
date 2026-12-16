
import { Injectable } from '@angular/core';
import { Capacitor, CapacitorHttp } from '@capacitor/core';
import { Network } from '@capacitor/network';

import { Article, NewsResponse } from '../models/article.model';

@Injectable({
  providedIn: 'root',
})
export class NewsService {
  private readonly apiUrl = Capacitor.isNativePlatform()
    ? 'http://127.0.0.1:3000/api/news'
    : '/api/news';

  async getNews(category = ''): Promise<Article[]> {
    const params = new URLSearchParams();

    if (category) {
      params.set('category', category);
    }

    return this.requestNews(params);
  }

  async searchNews(query: string): Promise<Article[]> {
    const params = new URLSearchParams();

    params.set('q', query.trim());

    return this.requestNews(params);
  }

  private async requestNews(
    params: URLSearchParams,
  ): Promise<Article[]> {
    const network = await Network.getStatus();

    if (!network.connected) {
      throw new Error('Відсутнє інтернет-з’єднання.');
    }

    const url = `${this.apiUrl}?${params.toString()}`;

    let data: NewsResponse;
    let status: number;

    try {
      if (Capacitor.isNativePlatform()) {
        const response = await CapacitorHttp.get({
          url,
          connectTimeout: 10000,
          readTimeout: 20000,
          responseType: 'json',
        });

        status = response.status;
        data = response.data;
      } else {
        const response = await fetch(url, {
          signal: AbortSignal.timeout(20000),
        });

        status = response.status;
        data = await response.json();
      }
    } catch {
      const currentNetwork = await Network.getStatus()
        .catch(() => null);

      if (currentNetwork?.connected === false) {
        throw new Error('Інтернет-з’єднання втрачено.');
      }

      throw new Error(
        'Не вдалося з’єднатися із сервером новин.',
      );
    }

    if (status === 429) {
      throw new Error(
        'Перевищено ліміт запитів. Спробуйте пізніше.',
      );
    }

    if (status === 401 || status === 403) {
      throw new Error('Помилка авторизації NewsAPI.');
    }

    if (
      status < 200 ||
      status >= 300 ||
      data.status !== 'ok' ||
      !Array.isArray(data.articles)
    ) {
      throw new Error('Помилка завантаження новин.');
    }

    return data.articles
      .filter(
        (article) =>
          article.title &&
          article.title !== '[Removed]' &&
          article.url,
      )
      .sort(
        (a, b) =>
          new Date(b.publishedAt).getTime() -
          new Date(a.publishedAt).getTime(),
      );
  }
}
