
const mongoose = require("mongoose");

const performanceSchema = new mongoose.Schema(
  {
    employee: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Employee",
      required: true
    },

    reviewPeriod: {
      type: String,
      required: true,
      trim: true
    },

    reviewDate: {
      type: Date,
      required: true
    },

    reviewer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },

    rating: {
      type: Number,
      required: true,
      min: 1,
      max: 5
    },

    goals: {
      type: String,
      trim: true,
      default: ""
    },

    achievements: {
      type: String,
      trim: true,
      default: ""
    },

    strengths: {
      type: String,
      trim: true,
      default: ""
    },

    improvements: {
      type: String,
      trim: true,
      default: ""
    },

    comments: {
      type: String,
      trim: true,
      maxlength: 1000,
      default: ""
    },

    status: {
      type: String,
      enum: ["Draft", "Completed"],
      default: "Completed"
    }
  },
  {
    timestamps: true
  }
);

performanceSchema.index({
  employee: 1,
  reviewDate: -1
});

module.exports = mongoose.model("Performance", performanceSchema);
