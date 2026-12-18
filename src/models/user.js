import { Schema, model } from 'mangoose';

const userSchema = new Schema({});

export const UserModel = model('user', userSchema);