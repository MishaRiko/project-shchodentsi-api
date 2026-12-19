import { Schema, model } from 'mongoose';

const categorySchema = new Schema({});

export const categoryModel = model('category', categorySchema);
