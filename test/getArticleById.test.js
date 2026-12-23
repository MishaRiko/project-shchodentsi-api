
import test from 'node:test';
import assert from 'node:assert/strict';
import express from 'express';
import { once } from 'node:events';
import { errors, celebrate } from 'celebrate';

import { Article } from '../src/models/article.js';
import { getArticleById } from '../src/controllers/articles/getArticleById.js';
import { getArticleByIdSchema } from '../src/validations/articlesValidation.js';
import { errorHandler } from '../src/middlewares/errorHandler.js';

const articleId = '68498236a100312bea050fe6';

const startServer = async (t) => {
  const app = express();

  app.get(
    '/:articleId',
    celebrate(getArticleByIdSchema),
    getArticleById,
  );

  app.use(errors());
  app.use(errorHandler);

  const server = app.listen(0, '127.0.0.1');
  t.after(() => server.close());

  await once(server, 'listening');

  return `http://127.0.0.1:${server.address().port}`;
};

const mockArticleQuery = (result) => ({
  populate() {
    return this;
  },
  lean: async () => result,
});

test('GET article by ID returns 200 and safe article data', async (t) => {
  const article = {
    _id: articleId,
    title: 'Test article',
    article: 'Test article content',
    category: {
      _id: '6f05b7d5bee1f5e42d0a0080',
      name: 'Health',
    },
    ownerId: {
      _id: 'author-id',
      name: 'Test Author',
      articlesAmount: 3,
    },
  };

  t.mock.method(Article, 'findById', () => mockArticleQuery(article));

  const baseUrl = await startServer(t);
  const response = await fetch(`${baseUrl}/${articleId}`);
  const data = await response.json();

  assert.equal(response.status, 200);
  assert.equal(data._id, articleId);
  assert.equal(data.author.name, 'Test Author');
  assert.equal(data.category.name, 'Health');
  assert.equal('email' in data.author, false);
  assert.equal('password' in data.author, false);
});

test('GET article by ID returns 400 for invalid ID', async (t) => {
  const findById = t.mock.method(Article, 'findById');

  const baseUrl = await startServer(t);
  const response = await fetch(`${baseUrl}/abc`);

  assert.equal(response.status, 400);
  assert.equal(findById.mock.callCount(), 0);
});

test('GET article by ID returns 404 when article does not exist', async (t) => {
  t.mock.method(Article, 'findById', () => mockArticleQuery(null));

  const baseUrl = await startServer(t);
  const response = await fetch(
    `${baseUrl}/000000000000000000000000`,
  );
  const data = await response.json();

  assert.equal(response.status, 404);
  assert.equal(data.message, 'Article not found');
});
