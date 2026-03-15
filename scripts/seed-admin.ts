/**
 * Admin User Seed Script
 *
 * Creates an admin user in MongoDB for initial setup.
 * Run with: npx tsx scripts/seed-admin.ts
 *
 * After verifying login works, you can safely delete this file.
 */

import { MongoClient } from "mongodb";
import bcrypt from "bcryptjs";

// ─── Configuration ──────────────────────────────────────────────────────────

const ADMIN_EMAIL = process.env.ADMIN_EMAIL || "admin@example.com";
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || "changeme123";
const ADMIN_NAME = process.env.ADMIN_NAME || "Admin";
const MONGODB_URI = process.env.MONGODB_URI;

// ─── Main ───────────────────────────────────────────────────────────────────

async function main() {
  if (!MONGODB_URI) {
    console.error("❌ MONGODB_URI is not set. Add it to your .env.local or pass it as an environment variable.");
    console.error("   Example: MONGODB_URI='mongodb://localhost:27017/myapp' npx tsx scripts/seed-admin.ts");
    process.exit(1);
  }

  console.log("🔌 Connecting to MongoDB...");
  const client = new MongoClient(MONGODB_URI);

  try {
    await client.connect();
    const db = client.db(); // uses the database from the URI

    // Check if user already exists
    const existing = await db.collection("users").findOne({ email: ADMIN_EMAIL });
    if (existing) {
      console.log(`⚠️  User with email "${ADMIN_EMAIL}" already exists. Skipping.`);
      return;
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(ADMIN_PASSWORD, 12);

    // Insert user
    await db.collection("users").insertOne({
      name: ADMIN_NAME,
      email: ADMIN_EMAIL,
      password: hashedPassword,
      createdAt: new Date(),
    });

    console.log("✅ Admin user created successfully!");
    console.log(`   Email:    ${ADMIN_EMAIL}`);
    console.log(`   Password: ${ADMIN_PASSWORD}`);
    console.log("");
    console.log("⚠️  Change the password after first login!");
    console.log("💡 You can safely delete this script after setup: rm scripts/seed-admin.ts");
  } catch (err) {
    console.error("❌ Failed to seed admin user:", err);
    process.exit(1);
  } finally {
    await client.close();
  }
}

main();
