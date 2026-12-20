import { Schema, model } from 'mongoose';

const articleSchema = new Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
    },

    article: {
      type: String,
      required: true,
    },

    img: {
      type: String,
      default: '',
    },

    category: {
      type: Schema.Types.ObjectId,
      ref: 'category',
      required: true,
    },

    rate: {
      type: Number,
      default: 0,
    },

    ownerId: {
      type: Schema.Types.ObjectId,
      ref: 'user',
      required: true,
    },

    date: {
      type: String,
    },
  },
  {
    timestamps: true,
    versionKey: false,
  },
);

articleSchema.index({ category: 1, date: -1, _id: -1 });

export const articleModel = model('article', articleSchema);
