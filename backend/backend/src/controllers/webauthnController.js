
const {
  generateRegistrationOptions,
  verifyRegistrationResponse,
  generateAuthenticationOptions,
  verifyAuthenticationResponse
} = require("@simplewebauthn/server");

const User = require("../models/user");
const Employee = require("../models/Employee");
const Attendance = require("../models/Attendance");
const WebAuthnCredential = require("../models/WebAuthnCredential");
const WebAuthnChallenge = require("../models/WebAuthnChallenge");

const {
  rpName,
  rpID,
  origin,
  authenticatorSelection
} = require("../config/webauthn");

// ========================================
// COMMON HELPERS
// ========================================

const getToday = () => {
  const now = new Date();

  return new Date(
    Date.UTC(
      now.getFullYear(),
      now.getMonth(),
      now.getDate()
    )
  );
};

const getActiveEmployeeUser = async (userId) => {
  const user = await User.findById(userId);

  if (!user || !user.isActive || user.role !== "employee") {
    return null;
  }

  const employee = await Employee.findById(user.employee);

  if (!employee || employee.status !== "Active") {
    return null;
  }

  return { user, employee };
};

// ========================================
// REGISTER WINDOWS HELLO OPTIONS
// ========================================

exports.generateRegistrationOptions = async (req, res) => {
  try {
    const account = await getActiveEmployeeUser(req.user._id);

    if (!account) {
      return res.status(403).json({
        success: false,
        message: "Active employee account not found."
      });
    }

    const { user } = account;

    const existingCredentials = await WebAuthnCredential.find({
      user: user._id
    });

    const options = await generateRegistrationOptions({
      rpName,
      rpID,
      userID: Buffer.from(user._id.toString()),
      userName: user.email,
      userDisplayName: user.name,
      attestationType: "none",
      authenticatorSelection: {
        ...authenticatorSelection
      },
      excludeCredentials: existingCredentials.map((credential) => ({
        id: credential.credentialID,
        transports: credential.transports
      })),
      timeout: 60000
    });

    await WebAuthnChallenge.findOneAndUpdate(
      {
        user: user._id,
        type: "registration"
      },
      {
        $set: {
          challenge: options.challenge,
          action: null,
          expiresAt: new Date(Date.now() + 5 * 60 * 1000)
        }
      },
      {
        upsert: true,
        new: true,
        runValidators: true
      }
    );

    return res.status(200).json({
      success: true,
      options
    });

  } catch (error) {
    console.error("Registration options error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to generate Windows Hello registration options."
    });
  }
};

// ========================================
// VERIFY WINDOWS HELLO REGISTRATION
// ========================================

exports.verifyRegistration = async (req, res) => {
  try {
    const account = await getActiveEmployeeUser(req.user._id);

    if (!account) {
      return res.status(403).json({
        success: false,
        message: "Active employee account not found."
      });
    }

    const { user } = account;

    if (!req.body.response) {
      return res.status(400).json({
        success: false,
        message: "Registration response is required."
      });
    }

    const challengeRecord = await WebAuthnChallenge.findOneAndDelete({
      user: user._id,
      type: "registration",
      expiresAt: { $gt: new Date() }
    });

    if (!challengeRecord) {
      return res.status(400).json({
        success: false,
        message: "Registration challenge expired or not found. Try again."
      });
    }

    const verification = await verifyRegistrationResponse({
      response: req.body.response,
      expectedChallenge: challengeRecord.challenge,
      expectedOrigin: origin,
      expectedRPID: rpID,
      requireUserVerification: true
    });

    if (!verification.verified || !verification.registrationInfo) {
      return res.status(400).json({
        success: false,
        message: "Windows Hello registration verification failed."
      });
    }

    const {
      credential,
      credentialDeviceType,
      credentialBackedUp
    } = verification.registrationInfo;

    const existingCredential = await WebAuthnCredential.findOne({
      credentialID: credential.id
    });

    if (existingCredential) {
      return res.status(409).json({
        success: false,
        message: "This security credential is already registered."
      });
    }

    const deviceName =
      typeof req.body.deviceName === "string"
        ? req.body.deviceName.trim().slice(0, 80)
        : "Windows Hello";

    await WebAuthnCredential.create({
      user: user._id,
      credentialID: credential.id,
      publicKey: Buffer.from(credential.publicKey),
      counter: credential.counter,
      transports: credential.transports || [],
      deviceType: credentialDeviceType,
      backedUp: credentialBackedUp,
      deviceName: deviceName || "Windows Hello"
    });

    return res.status(201).json({
      success: true,
      message: "Windows Hello registered successfully.",
      credential: {
        deviceName: deviceName || "Windows Hello",
        deviceType: credentialDeviceType,
        backedUp: credentialBackedUp
      }
    });

  } catch (error) {
    console.error("Registration verification error:", error);

    return res.status(400).json({
      success: false,
      message: "Unable to verify or register Windows Hello."
    });
  }
};

// ========================================
// CHECK REGISTERED WINDOWS HELLO
// ========================================

exports.getWebAuthnStatus = async (req, res) => {
  try {
    const account = await getActiveEmployeeUser(req.user._id);

    if (!account) {
      return res.status(403).json({
        success: false,
        message: "Active employee account not found."
      });
    }

    const credentials = await WebAuthnCredential.find({
      user: account.user._id
    }).select("deviceName deviceType backedUp createdAt");

    return res.status(200).json({
      success: true,
      hasCredential: credentials.length > 0,
      credentials
    });

  } catch (error) {
    console.error("WebAuthn status error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to check Windows Hello status."
    });
  }
};

// ========================================
// GENERATE ATTENDANCE VERIFICATION OPTIONS
// ========================================

exports.generateAttendanceOptions = async (req, res) => {
  try {
    const account = await getActiveEmployeeUser(req.user._id);

    if (!account) {
      return res.status(403).json({
        success: false,
        message: "Active employee account not found."
      });
    }

    const { user } = account;
    const { action } = req.body;

    if (!["check-in", "check-out"].includes(action)) {
      return res.status(400).json({
        success: false,
        message: "Invalid attendance action."
      });
    }

    const credentials = await WebAuthnCredential.find({
      user: user._id
    });

    if (!credentials.length) {
      return res.status(400).json({
        success: false,
        message: "Register Windows Hello before recording attendance."
      });
    }

    const options = await generateAuthenticationOptions({
      rpID,
      allowCredentials: credentials.map((credential) => ({
        id: credential.credentialID,
        transports: credential.transports
      })),
      userVerification: "required",
      timeout: 60000
    });

    await WebAuthnChallenge.findOneAndUpdate(
      {
        user: user._id,
        type: "attendance"
      },
      {
        $set: {
          challenge: options.challenge,
          action,
          expiresAt: new Date(Date.now() + 5 * 60 * 1000)
        }
      },
      {
        upsert: true,
        new: true,
        runValidators: true
      }
    );

    return res.status(200).json({
      success: true,
      options
    });

  } catch (error) {
    console.error("Attendance options error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to generate attendance verification options."
    });
  }
};

// ========================================
// VERIFY WINDOWS HELLO AND RECORD ATTENDANCE
// ========================================

exports.verifyAttendance = async (req, res) => {
  try {
    const account = await getActiveEmployeeUser(req.user._id);

    if (!account) {
      return res.status(403).json({
        success: false,
        message: "Active employee account not found."
      });
    }

    const { user, employee } = account;
    const { response, action } = req.body;

    if (!["check-in", "check-out"].includes(action)) {
      return res.status(400).json({
        success: false,
        message: "Invalid attendance action."
      });
    }

    if (!response || !response.id) {
      return res.status(400).json({
        success: false,
        message: "Windows Hello verification response is required."
      });
    }

    // Consume the one-time challenge for this exact action.
    const challengeRecord = await WebAuthnChallenge.findOneAndDelete({
      user: user._id,
      type: "attendance",
      action,
      expiresAt: { $gt: new Date() }
    });

    if (!challengeRecord) {
      return res.status(400).json({
        success: false,
        message: "Attendance challenge expired, invalid or already used. Try again."
      });
    }

    // Find a credential belonging to the logged-in employee.
    const storedCredential = await WebAuthnCredential.findOne({
      user: user._id,
      credentialID: response.id
    });

    if (!storedCredential) {
      return res.status(401).json({
        success: false,
        message: "This Windows Hello credential is not registered to your account."
      });
    }

    const publicKeyBytes = new Uint8Array(
      storedCredential.publicKey.buffer,
      storedCredential.publicKey.byteOffset,
      storedCredential.publicKey.byteLength
    );

    // Verify the actual cryptographic assertion.
    const verification = await verifyAuthenticationResponse({
      response,
      expectedChallenge: challengeRecord.challenge,
      expectedOrigin: origin,
      expectedRPID: rpID,
      credential: {
        id: storedCredential.credentialID,
        publicKey: publicKeyBytes,
        counter: storedCredential.counter,
        transports: storedCredential.transports
      },
      requireUserVerification: true
    });

    if (!verification.verified) {
      return res.status(401).json({
        success: false,
        message: "Windows Hello verification failed."
      });
    }

    // Update authenticator counter after successful verification.
    storedCredential.counter =
      verification.authenticationInfo.newCounter;

    await storedCredential.save();

    const today = getToday();
    const now = new Date();

    let attendance;

    // ====================================
    // CHECK IN
    // ====================================

    if (action === "check-in") {
      const existingAttendance = await Attendance.findOne({
        employee: employee._id,
        date: today
      });

      if (existingAttendance && existingAttendance.checkIn) {
        return res.status(409).json({
          success: false,
          message: "You have already checked in today."
        });
      }

      if (existingAttendance) {
        existingAttendance.checkIn = now;
        existingAttendance.checkInMethod = "windows_hello";
        existingAttendance.verificationStatus = "verified";
        attendance = await existingAttendance.save();
      } else {
        attendance = await Attendance.create({
          employee: employee._id,
          date: today,
          checkIn: now,
          checkInMethod: "windows_hello",
          verificationStatus: "verified",
          status: "Present"
        });
      }

    } else {

      // ==================================
      // CHECK OUT
      // ==================================

      attendance = await Attendance.findOne({
        employee: employee._id,
        date: today
      });

      if (!attendance || !attendance.checkIn) {
        return res.status(400).json({
          success: false,
          message: "You must check in before checking out."
        });
      }

      if (attendance.checkOut) {
        return res.status(409).json({
          success: false,
          message: "You have already checked out today."
        });
      }

      attendance.checkOut = now;
      attendance.checkOutMethod = "windows_hello";
      attendance.verificationStatus = "verified";

      attendance = await attendance.save();
    }

    return res.status(200).json({
      success: true,
      message:
        action === "check-in"
          ? "Attendance check-in verified and recorded."
          : "Attendance check-out verified and recorded.",
      attendance
    });

  } catch (error) {
    console.error("Attendance verification error:", error);

    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "An attendance record already exists for today."
      });
    }

    return res.status(500).json({
      success: false,
      message: "Unable to verify attendance and save the record."
    });
  }
};
