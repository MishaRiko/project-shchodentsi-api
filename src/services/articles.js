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

  // Фільтрація за категорією
  if (category) {
    filter.category = new Types.ObjectId(category);
  }

  // Підрахунок загальної кількості статей
  const totalItems = await articleModel.countDocuments(filter);

  const pipeline = [
    {
      $match: filter,
    },

    // Підрахунок користувачів, які зберегли статтю
    {
      $lookup: {
        from: UserModel.collection.name,
        localField: '_id',
        foreignField: 'savedArticles',
        let: {
          articleAuthor: '$author',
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

    // Формування поля savesCount
    {
      $addFields: {
        savesCount: {
          $ifNull: [
            {
              $arrayElemAt: ['$saves.count', 0],
            },
            0,
          ],
        },
      },
    },

    {
      $project: {
        saves: 0,
      },
    },

    // Сортування статей
    {
      $sort:
        type === 'popular'
          ? {
              savesCount: -1,
              createdAt: -1,
              _id: -1,
            }
          : {
              createdAt: -1,
              _id: -1,
            },
    },

    // Пагінація
    {
      $skip: skip,
    },

    {
      $limit: perPage,
    },
  ];

  const articles = await articleModel.aggregate(pipeline);

  const paginationData = calculatePaginationData(totalItems, perPage, page);

  return {
    data: articles,
    ...paginationData,
  };
};
