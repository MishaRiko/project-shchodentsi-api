import { Schema, model } from 'mangoose';

const articleSchema = new Schema({});

export const articleModel = model('article', articleSchema);