
import { Types } from 'mongoose';
import { Article } from '../models/article.js';
import { User } from '../models/user.js';
import { calculatePaginationData } from '../utils/calculatePaginationData.js';
import '../models/category.js';

export const createArticleService = async ({
  title,
  article,
  category,
  img,
  ownerId,
}) => {
  const newArticle = await Article.create({
    title,
    article,
    category,
    img: img ?? '',
    ownerId,
    date: new Date().toISOString().split('T')[0],
  });

  await User.findByIdAndUpdate(ownerId, {
    $inc: { articlesAmount: 1 },
  });

  return newArticle;
};

export const getArticlesService = async ({
  page = 1,
  perPage = 10,
  category,
  type = 'all',
} = {}) => {
  const skip = (page - 1) * perPage;

  const filter = {};

  if (category) {
    filter.category = new Types.ObjectId(category);
  }

  const totalItems = await Article.countDocuments(filter);

  const popularityStages = [
    {
      $lookup: {
        from: User.collection.name,
        localField: '_id',
        foreignField: 'savedArticles',
        let: {
          articleAuthor: '$ownerId',
        },
        pipeline: [
          {
            $match: {
              $expr: {
                $ne: ['$_id', '$$articleAuthor'],
              },
            },
          },
          {
            $count: 'count',
          },
        ],
        as: 'saves',
      },
    },
    {
      $addFields: {
        savesCount: {
          $ifNull: [{ $arrayElemAt: ['$saves.count', 0] }, 0],
        },
      },
    },
    {
      $project: {
        saves: 0,
      },
    },
  ];

  const paginationStages = [{ $skip: skip }, { $limit: perPage }];

  const pipeline = [{ $match: filter }];

  if (type === 'popular') {
    pipeline.push(
      ...popularityStages,
      {
        $sort: {
          savesCount: -1,
          date: -1,
          _id: -1,
        },
      },
      ...paginationStages,
    );
  } else {
    pipeline.push(
      {
        $sort: {
          date: -1,
          _id: -1,
        },
      },
      ...paginationStages,
      ...popularityStages,
    );
  }

  const articles = await Article.aggregate(pipeline);

  const paginationData = calculatePaginationData(totalItems, perPage, page);

  return {
    data: articles,
    ...paginationData,
  };
};

export const getArticleByIdService = async (articleId) => {
  const article = await Article.findById(articleId)
    .populate('ownerId', 'name avatar articlesAmount')
    .populate('category', 'name')
    .lean();

  if (!article) return null;

  const { ownerId, ...rest } = article;

  return { ...rest, author: ownerId ?? null };
};
