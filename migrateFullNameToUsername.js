const mongoose = require("mongoose");
require("dotenv").config();

const User = require("./models/User");

async function migrate() {
  try {
    await mongoose.connect(process.env.MONGO_URI);

    const result = await User.updateMany(
      { fullName: { $exists: true }, username: { $exists: false } },
      [
        { $set: { username: "$fullName" } },
        { $unset: "fullName" }
      ]
    );

    console.log(`Migrated ${result.modifiedCount} user(s) from fullName to username.`);
  } catch (error) {
    console.error("Migration failed:", error.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
}

migrate();
