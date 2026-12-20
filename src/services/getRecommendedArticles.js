import { Types } from 'mongoose';
import { articleModel } from '../models/article.js';
import { UserModel } from '../models/user.js';

export const getRecommendedArticlesService = async ({ category, page, perPage }) => {
  const skip = (page - 1) * perPage;
  const [result] = await articleModel.aggregate([
    { $match: { category: new Types.ObjectId(category) } },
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
    { $match: { savesCount: { $gt: 0 } } },
    { $project: { saves: 0 } },
    {
      $facet: {
        data: [
          { $sort: { savesCount: -1, date: -1, _id: -1 } },
          { $skip: skip },
          { $limit: perPage },
        ],
        counts: [{ $count: 'total' }],
      },
    },
  ]);

  const totalItems = result.counts[0]?.total ?? 0;
  const totalPages = Math.ceil(totalItems / perPage);

  return {
    data: result.data,
    page,
    perPage,
    totalItems,
    totalPages,
    hasPreviousPage: page > 1,
    hasNextPage: page < totalPages,
  };
};
