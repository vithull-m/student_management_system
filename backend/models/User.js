const mongoose = require('mongoose');

const userSchema = new mongoose.Schema(
  {
    email: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      lowercase: true,
    },
    passwordHash: {
      type: String,
      required: true,
      select: false,
    },
    role: {
      type: String,
      enum: ['admin', 'student'],
      required: true,
    },
    authVersion: {
      type: Number,
      default: 0,
    },
    student: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Student',
      unique: true,
      sparse: true,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('User', userSchema);
