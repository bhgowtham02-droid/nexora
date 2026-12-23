
const mongoose = require("mongoose");

const webAuthnChallengeSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true
    },

    challenge: {
      type: String,
      required: true
    },

    type: {
      type: String,
      enum: ["registration", "authentication", "attendance"],
      required: true
    },

    // Used only for attendance challenges
    action: {
      type: String,
      enum: ["check-in", "check-out"],
      default: null
    },

    expiresAt: {
      type: Date,
      required: true,
      index: { expires: 0 }
    }
  },
  {
    timestamps: true
  }
);

// One active challenge of each type per user.
webAuthnChallengeSchema.index(
  { user: 1, type: 1 },
  { unique: true }
);

module.exports =
  mongoose.models.WebAuthnChallenge ||
  mongoose.model("WebAuthnChallenge", webAuthnChallengeSchema);
