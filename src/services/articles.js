import { Types } from 'mongoose';
import { articleModel } from '../models/article.js';
import { UserModel } from '../models/user.js';
import { calculatePaginationData } from '../utils/calculatePaginationData.js';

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

  const totalItems = await articleModel.countDocuments(filter);

  const popularityStages = [
    {
      $lookup: {
        from: UserModel.collection.name,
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
          createdAt: -1,
          _id: -1,
        },
      },
      ...paginationStages,
    );
  } else {
    pipeline.push(
      {
        $sort: {
          createdAt: -1,
          _id: -1,
        },
      },
      ...paginationStages,
      ...popularityStages,
    );
  }

  const articles = await articleModel.aggregate(pipeline);

  const paginationData = calculatePaginationData(totalItems, perPage, page);

  return {
    data: articles,
    ...paginationData,
  };
};
