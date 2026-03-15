// app/api/admin/users/route.ts
import { NextResponse } from "next/server";
import { ObjectId } from "mongodb";
import bcrypt from "bcryptjs";
import { requireAuth, isAuthError } from "@/lib/auth";
import connectDB from "@/lib/mongodb";
import User from "@/models/User";

// GET all users
export async function GET() {
  // 🔒 AUTH CHECK
  const authResult = await requireAuth();
  if (isAuthError(authResult)) {
    return authResult; // Return 401
  }
  
  const session = authResult;
  console.log('✅ Authenticated user accessing users list:', session.user?.email);

  try {
    await connectDB();
    
    const users = await User.find({}, { password: 0 }).sort({ createdAt: -1 });
    
    return NextResponse.json({ 
      success: true,
      users 
    });
    
  } catch (error) {
    console.error("Failed to fetch users:", error);
    return NextResponse.json({ 
      success: false,
      error: "Failed to fetch users" 
    }, { status: 500 });
  }
}

// POST a new user
export async function POST(req: Request) {
  // 🔒 AUTH CHECK
  const authResult = await requireAuth();
  if (isAuthError(authResult)) {
    return authResult; // Return 401
  }
  
  const session = authResult;
  console.log('✅ Authenticated user creating new user:', session.user?.email);

  try {
    await connectDB();
    
    const body = await req.json();
    const { name, email, password } = body;

    if (!name || !email || !password) {
      return NextResponse.json({ 
        success: false,
        error: "Missing required fields" 
      }, { status: 400 });
    }

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return NextResponse.json({ 
        success: false,
        error: "User already exists" 
      }, { status: 409 });
    }

    // Hasha lösenordet innan det sparas
    const hashedPassword = await bcrypt.hash(password, 10);

    const newUser = new User({
      name,
      email,
      password: hashedPassword,
      createdAt: new Date(),
    });
    
    await newUser.save();

    console.log(`✅ New user created: ${email}`);

    return NextResponse.json({
      success: true,
      user: { 
        _id: newUser._id, 
        name, 
        email 
      },
    });
    
  } catch (error) {
    console.error("Failed to create user:", error);
    return NextResponse.json({ 
      success: false,
      error: "Failed to create user" 
    }, { status: 500 });
  }
}

// DELETE a user by ID
export async function DELETE(req: Request) {
  // 🔒 AUTH CHECK
  const authResult = await requireAuth();
  if (isAuthError(authResult)) {
    return authResult; // Return 401
  }
  
  const session = authResult;
  console.log('✅ Authenticated user deleting user:', session.user?.email);

  try {
    await connectDB();
    
    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");

    if (!id) {
      return NextResponse.json({ 
        success: false,
        error: "Missing user ID" 
      }, { status: 400 });
    }

    const result = await User.deleteOne({ _id: new ObjectId(id) });

    if (result.deletedCount === 0) {
      return NextResponse.json({ 
        success: false,
        error: "User not found" 
      }, { status: 404 });
    }

    console.log(`✅ User deleted: ${id}`);

    return NextResponse.json({ 
      success: true,
      message: "User deleted successfully" 
    });
    
  } catch (error) {
    console.error("Failed to delete user:", error);
    return NextResponse.json({ 
      success: false,
      error: "Failed to delete user" 
    }, { status: 500 });
  }
}