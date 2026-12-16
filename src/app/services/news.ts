
import { Injectable } from '@angular/core';
import { Article, NewsResponse } from '../models/article.model';

@Injectable({
  providedIn: 'root',
})
export class NewsService {
  private readonly apiUrl = '/api/news';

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
    const response = await fetch(
      `${this.apiUrl}?${params.toString()}`,
      {
        signal: AbortSignal.timeout(20000),
      },
    );

    const data = await response.json();

    if (!response.ok || data.status !== 'ok') {
      throw new Error(
        data.message || 'Помилка завантаження новин',
      );
    }

    const result = data as NewsResponse;

    return result.articles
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
