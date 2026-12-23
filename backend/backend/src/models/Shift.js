
const mongoose = require("mongoose");

const shiftSchema = new mongoose.Schema(
  {
    shiftId: {
      type: String,
      required: true,
      unique: true,
      uppercase: true,
      trim: true
    },

    name: {
      type: String,
      required: true,
      trim: true
    },

    code: {
      type: String,
      required: true,
      unique: true,
      uppercase: true,
      trim: true
    },

    start: {
      type: String,
      required: true,
      match: /^([01]\d|2[0-3]):[0-5]\d$/
    },

    end: {
      type: String,
      required: true,
      match: /^([01]\d|2[0-3]):[0-5]\d$/
    },

    breakTime: {
      type: Number,
      default: 60,
      min: 0,
      max: 480
    },

    days: {
      type: String,
      enum: [
        "Mon - Fri",
        "Mon - Sat",
        "Sat - Sun",
        "All Days",
        "Flexible"
      ],
      default: "Mon - Fri"
    },

    status: {
      type: String,
      enum: ["Active", "Inactive"],
      default: "Active"
    }
  },
  {
    timestamps: true
  }
);

module.exports =
  mongoose.models.Shift ||
  mongoose.model("Shift", shiftSchema);
