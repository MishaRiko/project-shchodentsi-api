import { once } from 'node:events';
import test from 'node:test';
import assert from 'node:assert/strict';
import jwt from 'jsonwebtoken';
import cookieParser from 'cookie-parser';
import express from 'express';
import { errors as celebrateErrors } from 'celebrate';
import { authenticate } from '../src/middlewares/authenticate.js';
import { errorHandler } from '../src/middlewares/errorHandler.js';
import { Article } from '../src/models/article.js';
import { Session } from '../src/models/session.js';
import { User } from '../src/models/user.js';
import userRoutes from '../src/routes/userRoutes.js';
import {
  addSavedArticle,
  removeSavedArticle,
} from '../src/services/savedArticles.js';

const articleId = '507f1f77bcf86cd799439011';
const userId = '507f191e810c19729de860ea';
const sessionId = '507f191e810c19729de860ec';
const jwtSecret = 'test-secret';

const mockAuthenticatedUser = (t) => {
  t.mock.method(Session, 'findOne', async (filter) =>
    filter._id === sessionId && filter.userId === userId
      ? { _id: sessionId }
      : null,
  );
  t.mock.method(User, 'findById', (id) => ({
    select: async () => (id === userId ? { _id: userId } : null),
  }));
};

const startTestServer = async (t) => {
  mockAuthenticatedUser(t);
  process.env.JWT_SECRET = jwtSecret;
  const app = express();
  app.use(cookieParser());
  app.use('/api/users', userRoutes);
  app.use(celebrateErrors());
  app.use(errorHandler);

  const server = app.listen(0, '127.0.0.1');
  await once(server, 'listening');

  t.after(async () => {
    server.closeAllConnections();
    await new Promise((resolve, reject) => {
      server.close((error) => (error ? reject(error) : resolve()));
    });
  });

  return `http://127.0.0.1:${server.address().port}/api/users/saved-articles`;
};

const accessTokenCookie = (id = userId) => {
  process.env.JWT_SECRET = jwtSecret;
  return `accessToken=${jwt.sign({ userId: id }, jwtSecret)}; sessionId=${sessionId}`;
};

test('rejects an invalid article ObjectId', async () => {
  await assert.rejects(
    addSavedArticle({ userId, articleId: 'invalid-id' }),
    (error) => error.status === 400,
  );
});

test('rejects removal with an invalid article ObjectId', async () => {
  await assert.rejects(
    removeSavedArticle({ userId, articleId: 'invalid-id' }),
    (error) => error.status === 400,
  );
});

test('rejects an article that does not exist', async (t) => {
  t.mock.method(Article, 'exists', async () => null);

  await assert.rejects(
    addSavedArticle({ userId, articleId }),
    (error) => error.status === 404,
  );
});

test('uses $addToSet to prevent duplicate saved articles', async (t) => {
  t.mock.method(Article, 'exists', async () => ({ _id: articleId }));

  let filter;
  let update;
  const savedArticles = [];
  t.mock.method(
    User,
    'findOneAndUpdate',
    async (nextFilter, operation) => {
      filter = nextFilter;
      update = operation;
      if (!savedArticles.includes(operation.$addToSet.savedArticles)) {
        savedArticles.push(operation.$addToSet.savedArticles);
      }
      return { savedArticles: [...savedArticles] };
    },
  );

  const firstSave = await addSavedArticle({ userId, articleId });
  const repeatedSave = await addSavedArticle({ userId, articleId });

  assert.equal(filter._id, userId);
  assert.deepEqual(update, {
    $addToSet: { savedArticles: articleId },
  });
  assert.deepEqual(firstSave.savedArticles, [articleId]);
  assert.deepEqual(repeatedSave.savedArticles, [articleId]);
});

test('removes only the saved article from the current user', async (t) => {
  let filter;
  let update;
  t.mock.method(
    User,
    'findOneAndUpdate',
    async (nextFilter, operation) => {
      filter = nextFilter;
      update = operation;
      return { savedArticles: [] };
    },
  );

  const user = await removeSavedArticle({ userId, articleId });

  assert.equal(filter._id, userId);
  assert.equal(filter.savedArticles, articleId);
  assert.deepEqual(update, {
    $pull: { savedArticles: articleId },
  });
  assert.deepEqual(user.savedArticles, []);
});

test('rejects removal of an article that is not saved', async (t) => {
  t.mock.method(User, 'findOneAndUpdate', async () => null);

  await assert.rejects(
    removeSavedArticle({ userId, articleId }),
    (error) => error.status === 404,
  );
});

test('rejects saving an article when the user does not exist', async (t) => {
  t.mock.method(Article, 'exists', async () => ({ _id: articleId }));
  t.mock.method(User, 'findOneAndUpdate', async () => null);

  await assert.rejects(
    addSavedArticle({ userId, articleId }),
    (error) => error.status === 404 && error.message === 'User not found',
  );
});

test('rejects requests without authorization', async () => {
  let error;

  await authenticate({ cookies: {} }, {}, (nextError) => {
    error = nextError;
  });

  assert.equal(error.status, 401);
});

test('rejects an invalid access token', async () => {
  let error;

  await authenticate(
    { cookies: { accessToken: 'invalid-token', sessionId } },
    {},
    (nextError) => {
      error = nextError;
    },
  );

  assert.equal(error.status, 401);
});

test('allows a valid access token after checking the session and user', async (t) => {
  mockAuthenticatedUser(t);
  process.env.JWT_SECRET = jwtSecret;
  const accessToken = jwt.sign({ userId }, jwtSecret);
  let nextCalled = false;
  const request = { cookies: { accessToken, sessionId } };

  await authenticate(request, {}, (error) => {
    assert.equal(error, undefined);
    nextCalled = true;
  });

  assert.equal(request.user.userId, userId);
  assert.equal(nextCalled, true);
});

test('POST saves an article and returns the saved-article contract', async (t) => {
  t.mock.method(Article, 'exists', async () => ({ _id: articleId }));

  let filter;
  let update;
  t.mock.method(User, 'findOneAndUpdate', async (nextFilter, operation) => {
    filter = nextFilter;
    update = operation;
    return { savedArticles: [articleId] };
  });

  const baseUrl = await startTestServer(t);
  const response = await fetch(`${baseUrl}/${articleId}`, {
    method: 'POST',
    headers: { cookie: accessTokenCookie() },
  });

  assert.equal(response.status, 200);
  assert.deepEqual(await response.json(), {
    message: 'Article saved',
    savedArticles: [articleId],
  });
  assert.deepEqual(filter, { _id: userId });
  assert.deepEqual(update, { $addToSet: { savedArticles: articleId } });
});

test('DELETE removes an article atomically for only the authenticated user', async (t) => {
  let filter;
  let update;
  const users = new Map([
    [userId, { savedArticles: [articleId] }],
    ['507f191e810c19729de860eb', { savedArticles: [articleId] }],
  ]);
  t.mock.method(User, 'findOneAndUpdate', async (nextFilter, operation) => {
    filter = nextFilter;
    update = operation;
    const user = users.get(nextFilter._id);
    if (!user || !user.savedArticles.includes(nextFilter.savedArticles)) {
      return null;
    }

    user.savedArticles = user.savedArticles.filter(
      (savedArticleId) => savedArticleId !== operation.$pull.savedArticles,
    );
    return { savedArticles: [...user.savedArticles] };
  });

  const baseUrl = await startTestServer(t);
  const response = await fetch(`${baseUrl}/${articleId}`, {
    method: 'DELETE',
    headers: { cookie: accessTokenCookie() },
  });

  assert.equal(response.status, 200);
  assert.deepEqual(await response.json(), {
    message: 'Article removed',
    savedArticles: [],
  });
  assert.deepEqual(filter, { _id: userId, savedArticles: articleId });
  assert.deepEqual(update, { $pull: { savedArticles: articleId } });
  const repeatedResponse = await fetch(`${baseUrl}/${articleId}`, {
    method: 'DELETE',
    headers: { cookie: accessTokenCookie() },
  });
  assert.equal(repeatedResponse.status, 404);
  assert.deepEqual(await repeatedResponse.json(), {
    message: 'Article is not saved',
  });
  assert.deepEqual(users.get(userId).savedArticles, []);
  assert.deepEqual(
    users.get('507f191e810c19729de860eb').savedArticles,
    [articleId],
  );
});

test('saved-article routes return expected authorization and validation errors', async (t) => {
  const baseUrl = await startTestServer(t);
  const unauthenticated = await fetch(`${baseUrl}/${articleId}`, {
    method: 'POST',
  });
  assert.equal(unauthenticated.status, 401);
  assert.deepEqual(await unauthenticated.json(), { message: 'Not authorized' });

  const invalidToken = await fetch(`${baseUrl}/${articleId}`, {
    method: 'DELETE',
    headers: { cookie: `accessToken=invalid-token; sessionId=${sessionId}` },
  });
  assert.equal(invalidToken.status, 401);
  assert.deepEqual(await invalidToken.json(), {
    message: 'Invalid or expired token',
  });

  const invalidId = await fetch(`${baseUrl}/invalid-id`, {
    method: 'POST',
    headers: { cookie: accessTokenCookie() },
  });
  assert.equal(invalidId.status, 400);
  assert.equal(typeof (await invalidId.json()).message, 'string');

  const invalidDeleteId = await fetch(`${baseUrl}/invalid-id`, {
    method: 'DELETE',
    headers: { cookie: accessTokenCookie() },
  });
  assert.equal(invalidDeleteId.status, 400);
  assert.equal(typeof (await invalidDeleteId.json()).message, 'string');
});

test('POST returns 404 JSON for a missing article or user', async (t) => {
  const baseUrl = await startTestServer(t);
  let articleExists = false;
  t.mock.method(Article, 'exists', async () =>
    articleExists ? { _id: articleId } : null,
  );

  const missingArticle = await fetch(`${baseUrl}/${articleId}`, {
    method: 'POST',
    headers: { cookie: accessTokenCookie() },
  });
  assert.equal(missingArticle.status, 404);
  assert.deepEqual(await missingArticle.json(), { message: 'Article not found' });

  articleExists = true;
  t.mock.method(User, 'findOneAndUpdate', async () => null);

  const missingUser = await fetch(`${baseUrl}/${articleId}`, {
    method: 'POST',
    headers: { cookie: accessTokenCookie() },
  });
  assert.equal(missingUser.status, 404);
  assert.deepEqual(await missingUser.json(), { message: 'User not found' });
});

test('DELETE cannot remove an article saved only by another user', async (t) => {
  const otherUserId = '507f191e810c19729de860eb';
  const users = new Map([
    [userId, { savedArticles: [] }],
    [otherUserId, { savedArticles: [articleId] }],
  ]);
  let filter;
  let update;
  t.mock.method(User, 'findOneAndUpdate', async (nextFilter, operation) => {
    filter = nextFilter;
    update = operation;
    const user = users.get(nextFilter._id);
    if (!user || !user.savedArticles.includes(nextFilter.savedArticles)) {
      return null;
    }

    user.savedArticles = user.savedArticles.filter(
      (savedArticleId) => savedArticleId !== operation.$pull.savedArticles,
    );
    return { savedArticles: [...user.savedArticles] };
  });

  const baseUrl = await startTestServer(t);
  const response = await fetch(`${baseUrl}/${articleId}`, {
    method: 'DELETE',
    headers: { cookie: accessTokenCookie() },
  });

  assert.equal(response.status, 404);
  assert.deepEqual(await response.json(), { message: 'Article is not saved' });
  assert.deepEqual(filter, { _id: userId, savedArticles: articleId });
  assert.deepEqual(update, { $pull: { savedArticles: articleId } });
  assert.deepEqual(users.get(userId).savedArticles, []);
  assert.deepEqual(users.get(otherUserId).savedArticles, [articleId]);
});

test('savedArticles schema uses the current Article model reference', () => {
  assert.equal(User.modelName, 'User');
  assert.equal(Article.modelName, 'Article');
  assert.equal(
    User.schema.path('savedArticles').embeddedSchemaType.options.ref,
    'Article',
  );
});
