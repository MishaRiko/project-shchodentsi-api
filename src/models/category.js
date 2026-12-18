import { Schema, model } from 'mangoose';

const categorySchema = new Schema({});

export const categoryModel = model('category', categorySchema);