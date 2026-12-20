import { Schema, model } from 'mongoose';

const articleSchema = new Schema(
  {
    img: { type: String, default: '' },
    title: { type: String, required: true },
    article: { type: String, required: true },
    category: { type: Schema.Types.ObjectId },
    rate: { type: Number, default: 0 },
    ownerId: { type: Schema.Types.ObjectId, ref: 'user', required: true },
    date: { type: String },
  },
  { versionKey: false },
);

export const articleModel = model('article', articleSchema);
