import { Schema, model } from 'mongoose';

const articleSchema = new Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
    },

    content: {
      type: String,
      required: true,
    },

    image: {
      type: String,
      default: '',
    },

    category: {
      type: Schema.Types.ObjectId,
      ref: 'category',
      required: true,
    },

    author: {
      type: Schema.Types.ObjectId,
      ref: 'user',
      required: true,
    },
  },
  {
    timestamps: true,
    versionKey: false,
  },
);

articleSchema.index({ category: 1, createdAt: -1 });

export const articleModel = model('article', articleSchema);
