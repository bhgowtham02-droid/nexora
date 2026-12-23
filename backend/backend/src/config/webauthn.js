
const rpName = "NEXORA HRMS";

// Local development configuration
const rpID = "localhost";

const origin = "http://localhost:5173";

const webAuthnConfig = {
  rpName,
  rpID,
  origin,

  // Require Windows Hello user verification.
  authenticatorSelection: {
    authenticatorAttachment: "platform",
    residentKey: "required",
    requireResidentKey: true,
    userVerification: "required"
  }
};

module.exports = webAuthnConfig;
