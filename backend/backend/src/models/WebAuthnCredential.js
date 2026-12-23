
const mongoose = require("mongoose");

const webAuthnCredentialSchema = new mongoose.Schema(
  {
    // NEXORA account that owns this credential
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true
    },

    // Unique WebAuthn credential identifier
    credentialID: {
      type: String,
      required: true,
      unique: true,
      trim: true
    },

    // Public key used to verify authentication signatures
    publicKey: {
      type: Buffer,
      required: true
    },

    // Signature counter used for authenticator verification
    counter: {
      type: Number,
      required: true,
      default: 0,
      min: 0
    },

    // Supported authenticator transports
    transports: {
      type: [String],
      enum: [
        "usb",
        "nfc",
        "ble",
        "smart-card",
        "hybrid",
        "internal"
      ],
      default: []
    },

    // Authenticator device type
    deviceType: {
      type: String,
      enum: ["singleDevice", "multiDevice"],
      default: "singleDevice"
    },

    // Whether the credential is backed up
    backedUp: {
      type: Boolean,
      default: false
    },

    // User-friendly credential name
    deviceName: {
      type: String,
      default: "Windows Hello",
      trim: true,
      maxlength: 80
    }
  },
  {
    timestamps: true
  }
);

webAuthnCredentialSchema.index({
  user: 1,
  createdAt: -1
});

module.exports =
  mongoose.models.WebAuthnCredential ||
  mongoose.model("WebAuthnCredential", webAuthnCredentialSchema);
