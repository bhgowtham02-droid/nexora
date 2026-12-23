
const mongoose = require("mongoose");

exports.checkHealth = (req, res) => {
  const databaseConnected =
    mongoose.connection.readyState === 1;

  res.status(databaseConnected ? 200 : 503).json({
    success: databaseConnected,
    application: "NEXORA",
    server: "Running",
    database: databaseConnected ? "Connected" : "Disconnected",
    message: databaseConnected
      ? "NEXORA backend and MongoDB are working."
      : "MongoDB connection is not available."
  });
};
