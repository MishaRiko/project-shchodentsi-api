import { Types } from 'mongoose';
import { articleModel } from '../../models/article.js';
import { UserModel } from '../../models/user.js';

export const getRecommendedArticles = async (req, res) => {
  const { category, page = 1, perPage = 3 } = req.query;

  const skip = (page - 1) * perPage;

  const filter = {
    category: new Types.ObjectId(category),
  };

  const [articles, totalItems] = await Promise.all([
    articleModel.aggregate([
      {
        $match: filter,
      },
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
      {
        $sort: {
          savesCount: -1,
          date: -1,
          _id: -1,
        },
      },
      {
        $skip: skip,
      },
      {
        $limit: Number(perPage),
      },
    ]),

    articleModel.countDocuments(filter),
  ]);

  const totalPages = Math.ceil(totalItems / perPage);

  res.status(200).json({
    message: 'Recommended articles fetched successfully',
    data: articles,
    page: Number(page),
    perPage: Number(perPage),
    totalItems,
    totalPages,
    hasPreviousPage: Number(page) > 1,
    hasNextPage: Number(page) < totalPages,
  });
};
