// lib/authOptions.ts
import { NextAuthOptions } from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import { MongoClient } from "mongodb";
import bcrypt from "bcryptjs";

const uri = process.env.MONGODB_URI!;
let client: MongoClient | null = null;

async function connectToDatabase() {
  if (!client) {
    client = new MongoClient(uri);
    await client.connect();
  }
  return client.db();
}

export const authOptions: NextAuthOptions = {
  providers: [
    CredentialsProvider({
      name: "Credentials",
      credentials: {
        email: { label: "E-post", type: "text", placeholder: "admin@example.com" },
        password: { label: "Lösenord", type: "password" }
      },
      async authorize(credentials) {
        const db = await connectToDatabase();

        const user = await db.collection("users").findOne({ 
          email: credentials?.email 
        });

        if (!user) {
          console.log("❌ Ingen användare hittades");
          return null;
        }

        const isValid = await bcrypt.compare(
          credentials!.password, 
          user.password
        );

        if (!isValid) {
          console.log("❌ Ogiltigt lösenord");
          return null;
        }

        return { 
          id: user._id.toString(), 
          email: user.email 
        };
      }
    })
  ],
  session: { strategy: "jwt" },
  secret: process.env.NEXTAUTH_SECRET,
  pages: {
    signIn: "/login"
  }
};