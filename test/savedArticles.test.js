import test from 'node:test';
import assert from 'node:assert/strict';
import jwt from 'jsonwebtoken';
import { authenticate } from '../src/middlewares/authenticate.js';
import { Article } from '../src/models/article.js';
import { User } from '../src/models/user.js';
import {
  addSavedArticle,
  removeSavedArticle,
} from '../src/services/savedArticles.js';

const articleId = '507f1f77bcf86cd799439011';
const userId = '507f191e810c19729de860ea';

test('rejects an invalid article ObjectId', async () => {
  await assert.rejects(
    addSavedArticle({ userId, articleId: 'invalid-id' }),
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
  t.mock.method(
    User,
    'findOneAndUpdate',
    async (nextFilter, operation) => {
      filter = nextFilter;
      update = operation;
      return { savedArticles: [articleId] };
    },
  );

  const user = await addSavedArticle({ userId, articleId });

  assert.equal(filter._id, userId);
  assert.deepEqual(update, {
    $addToSet: { savedArticles: articleId },
  });
  assert.deepEqual(user.savedArticles, [articleId]);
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

test('rejects requests without authorization', () => {
  let error;

  authenticate(
    { cookies: {} },
    {},
    (nextError) => {
      error = nextError;
    },
  );

  assert.equal(error.status, 401);
});

test('rejects an invalid access token', () => {
  let error;

  authenticate(
    { cookies: { accessToken: 'invalid-token' } },
    {},
    (nextError) => {
      error = nextError;
    },
  );

  assert.equal(error.status, 401);
});

test('allows a valid access token', () => {
  process.env.JWT_SECRET = 'test-secret';
  const accessToken = jwt.sign({ userId }, process.env.JWT_SECRET);
  let nextCalled = false;
  const request = { cookies: { accessToken } };

  authenticate(
    request,
    {},
    (error) => {
      assert.equal(error, undefined);
      nextCalled = true;
    },
  );

  assert.equal(request.user.userId, userId);
  assert.equal(nextCalled, true);
});
