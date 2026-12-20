import { Schema, model } from 'mongoose';

const userSchema = new Schema(
  {
    username: {
      type: String,
      trim: true,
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
    password: {
      type: String,
      trim: true,
      required: true,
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

userSchema.pre('save', function () {
  if (!this.username) {
    this.username = this.email;
  }
});

userSchema.methods.toJSON = function () {
  const obj = this.toObject();
  delete obj.password;
  return obj;
};

userSchema.index({ savedArticles: 1 });

export const UserModel = model('user', userSchema);
