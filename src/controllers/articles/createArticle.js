import { v2 as cloudinary } from 'cloudinary';
import createHttpError from 'http-errors';
import { Category } from '../../models/category.js';
import { createArticleService } from '../../services/articles.js';

const saveCover = (buffer) => new Promise((resolve, reject) => {
  cloudinary.uploader.upload_stream(
    { folder: 'articles', resource_type: 'image', allowed_formats: ['jpg', 'jpeg', 'png', 'webp'] },
    (error, result) => {
      if (error?.http_code === 400) return reject(createHttpError(400, 'Invalid image'));
      if (error || !result?.secure_url) return reject(createHttpError(502, 'Image upload failed'));
      resolve(result.secure_url);
    },
  ).end(buffer);
});

export const createArticle = async (req, res) => {
  const { title, article, category } = req.body;
  if (!(await Category.exists({ _id: category }))) {
    throw createHttpError(400, 'Category not found');
  }
  const img = await saveCover(req.file.buffer);
  const newArticle = await createArticleService({
    title, article, category, img, ownerId: req.user.userId,
  });
  res.status(201).json({ id: newArticle._id });
};
