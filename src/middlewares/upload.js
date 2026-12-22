import { v2 as cloudinary } from 'cloudinary';
import multer from 'multer';

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

const maxBytes = 1024 * 1024;
const parseCover = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: maxBytes, files: 1, fields: 3 },
}).single('img');

export const uploadArticleCover = (req, res, next) => {
  parseCover(req, res, (error) => {
    if (error instanceof multer.MulterError) {
      const message = error.code === 'LIMIT_FILE_SIZE'
        ? 'Image must not exceed 1 MB'
        : 'Invalid article form';
      return res.status(400).json({ message });
    }
    if (error) return next(error);
    if (!req.file?.size) return res.status(400).json({ message: 'Image is required' });
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(req.file.mimetype)) {
      return res.status(400).json({ message: 'Unsupported image type' });
    }
    next();
  });
};
