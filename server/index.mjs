
import { createServer } from 'node:http';

const PORT = 3000;
const API_KEY = process.env.NEWS_API_KEY;

const categories = [
  'general',
  'business',
  'technology',
  'sports',
  'health',
  'science',
  'entertainment',
];

if (!API_KEY) {
  console.error('Не знайдено NEWS_API_KEY у файлі .env');
  process.exit(1);
}

const server = createServer(async (req, res) => {
  res.setHeader('Content-Type', 'application/json; charset=utf-8');

  const requestUrl = new URL(req.url, 'http://localhost:3000');

  if (req.method !== 'GET' || requestUrl.pathname !== '/api/news') {
    res.writeHead(404);
    res.end(JSON.stringify({ message: 'Маршрут не знайдено' }));
    return;
  }

  const category = requestUrl.searchParams.get('category');

const query = (requestUrl.searchParams.get('q') ?? '').trim();

if (query.length > 100) {
  res.writeHead(400);
  res.end(JSON.stringify({
    message: 'Пошуковий запит занадто довгий',
  }));
  return;
}

  if (category && !categories.includes(category)) {
    res.writeHead(400);
    res.end(JSON.stringify({ message: 'Некоректна категорія' }));
    return;
  }

  try {
   const apiUrl = new URL(
  query
    ? 'https://newsapi.org/v2/everything'
    : 'https://newsapi.org/v2/top-headlines'
);

apiUrl.searchParams.set('pageSize', '30');

if (query) {
  apiUrl.searchParams.set('q', query);
  apiUrl.searchParams.set('sortBy', 'publishedAt');
} else {
  apiUrl.searchParams.set('country', 'us');

  if (category) {
    apiUrl.searchParams.set('category', category);
  }
}

    const response = await fetch(apiUrl, {
      headers: {
        'X-Api-Key': API_KEY,
      },
      signal: AbortSignal.timeout(15000),
    });

    const data = await response.json();

    res.writeHead(response.status);
    res.end(JSON.stringify(data));
  } catch (error) {
    console.error('Помилка запиту до NewsAPI:', error.message);

    res.writeHead(502);
    res.end(
      JSON.stringify({
        message: 'Не вдалося завантажити новини',
      }),
    );
  }
});

server.listen(PORT, '127.0.0.1', () => {
  console.log(`NewsFeed API: http://127.0.0.1:${PORT}`);
});
