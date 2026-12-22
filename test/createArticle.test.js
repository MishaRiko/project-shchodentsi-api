import test from 'node:test';
import assert from 'node:assert/strict';
import express from 'express';
import { once } from 'node:events';
import { errors, celebrate } from 'celebrate';
import { v2 as cloudinary } from 'cloudinary';
import { uploadArticleCover } from '../src/middlewares/upload.js';
import { createArticleSchema } from '../src/validations/articlesValidation.js';
import { createArticle } from '../src/controllers/articles/createArticle.js';
import { errorHandler } from '../src/middlewares/errorHandler.js';
import { Category } from '../src/models/category.js';
import { Article } from '../src/models/article.js';
import { User } from '../src/models/user.js';

const category = '6f05b7d5bee1f5e42d0a0080';
const max = 1024 * 1024;

test('article creation validates before upload', async (t) => {
  const app = express();
  app.post('/', (req, res, next) => {
    req.user = { userId: 'author' };
    next();
  }, uploadArticleCover, celebrate(createArticleSchema), createArticle);
  app.use(errors());
  app.use(errorHandler);
  const server = app.listen(0, '127.0.0.1');
  t.after(() => server.close());
  await once(server, 'listening');
  t.mock.method(Category, 'exists', async ({ _id }) => _id === category);
  const upload = t.mock.method(cloudinary.uploader, 'upload_stream', (options, cb) => ({
    end: () => cb(null, { secure_url: 'https://example.org/image.jpg' }),
  }));
  const create = t.mock.method(Article, 'create', async () => ({ _id: 'created' }));
  t.mock.method(User, 'findByIdAndUpdate', async () => ({}));

  const send = async ({ size = 10, type = 'image/jpeg', ...fields }) => {
    const data = new FormData();
    if (size !== null) data.append('img', new Blob([Buffer.alloc(size)], { type }), 'file.jpg');
    for (const [key, value] of Object.entries({ title: 'AB', article: 'a'.repeat(12), category, ...fields })) {
      if (value !== null) data.append(key, value);
    }
    const response = await fetch('http://127.0.0.1:' + server.address().port, { method: 'POST', body: data });
    await response.json();
    return response.status;
  };
  for (const invalid of [
    { size: null }, { size: 0 }, { size: max + 1 }, { type: 'text/plain' },
    { title: null }, { title: ' A ' }, { title: 'a'.repeat(41) },
    { article: null }, { article: 'a'.repeat(11) }, { article: 'a'.repeat(3001) },
    { category: null }, { category: 'bad' }, { category: 'a'.repeat(24) },
  ]) assert.equal(await send(invalid), 400, JSON.stringify(invalid).slice(0,60));
  assert.equal(upload.mock.callCount(), 0);
  assert.equal(create.mock.callCount(), 0);
  assert.equal(await send({}), 201);
  assert.equal(await send({ size: max, title: 'a'.repeat(40), article: 'a'.repeat(3000) }), 201);
  assert.equal(create.mock.callCount(), 2);
  assert.equal(create.mock.calls[0].arguments[0].img, 'https://example.org/image.jpg');
});
