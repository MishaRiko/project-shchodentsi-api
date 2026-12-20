import { Schema, model } from 'mongoose';

const userSchema = new Schema(
  {
    username: {
      type: String,
      trim: true,
      required: true,
      alias: 'name',
    },

    email: {
      type: String,
      required: true,
      trim: true,
    },

    avatar: {
      type: String,
      default: 'https://ac.goit.global/fullstack/react/default-avatar.jpg',
      alias: 'avatarUrl',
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
        ref: 'article',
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

userSchema.pre('validate', function () {
  if (!this.username) {
    this.username = this.email;
  }
});

userSchema.methods.toJSON = function () {
  const obj = this.toObject({ virtuals: true });
  delete obj.password;
  return obj;
};

userSchema.index({ savedArticles: 1 });
export const UserModel = model('user', userSchema);
