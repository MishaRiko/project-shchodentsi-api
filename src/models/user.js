import { model, Schema } from 'mongoose';

const userSchema = new Schema(
  {
    name: {
      type: String,
      trim: true,
      required: true,
    },

    email: {
      type: String,
      required: true,
      trim: true,
    },

    avatar: {
      type: String,
      default: 'https://ac.goit.global/fullstack/react/default-avatar.jpg',
    },

    avatarUrl: {
      type: String,
    },

    password: {
      type: String,
      required: true,
    },

    articlesAmount: {
      type: Number,
      default: 0,
      min: 0,
    },

    savedArticles: [
      {
        type: Schema.Types.ObjectId,
        ref: 'Article',
      },
    ],
  },
  {
    timestamps: true,
    versionKey: false,
  },
);

userSchema.index(
  { email: 1 },
  {
    name: 'email_unique',
    unique: true,
    partialFilterExpression: { email: { $type: 'string' } },
  },
);

userSchema.methods.toJSON = function () {
  const obj = this.toObject({ virtuals: true });
  delete obj.password;
  return obj;
};

userSchema.index({ savedArticles: 1 });
export const User = model('User', userSchema);
