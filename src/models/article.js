import { Schema, model } from 'mongoose';

const articleSchema = new Schema({});

export const articleModel = model('article', articleSchema);
