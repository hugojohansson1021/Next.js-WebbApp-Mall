// app/api/admin/blocked-ips/route.ts
import { NextRequest, NextResponse } from "next/server";
import { requireAuth, isAuthError } from "@/lib/auth";
import connectDB from "@/lib/mongodb";
import BlockedIP from "@/models/BlockedIP";

// GET: Lista alla blockerade IPs
export async function GET() {
  // 🔒 AUTH CHECK
  const authResult = await requireAuth();
  if (isAuthError(authResult)) {
    return authResult;
  }
  
  try {
    await connectDB();
    
    const blockedIPs = await BlockedIP.find()
      .sort({ blockedAt: -1 })
      .limit(100);
    
    const now = new Date();
    
    const ips = blockedIPs.map(block => {
      const hoursLeft = block.permanent 
        ? 'Permanent' 
        : Math.max(0, Math.round((block.expiresAt.getTime() - now.getTime()) / (60 * 60 * 1000)));
      
      return {
        ip: block.ip,
        reason: block.reason,
        severity: block.severity,
        blockType: block.blockType,
        blockedAt: block.blockedAt,
        expiresAt: block.expiresAt,
        hoursLeft,
        requestCount: block.requestCount,
        attemptsSinceBlock: block.attemptsSinceBlock,
        permanent: block.permanent,
        paths: block.paths.slice(0, 5)
      };
    });
    
    return NextResponse.json({ 
      success: true,
      count: ips.length,
      blockedIPs: ips 
    }, { status: 200 });
    
  } catch (error) {
    console.error('Error fetching blocked IPs:', error);
    return NextResponse.json({ 
      success: false,
      error: 'Failed to fetch blocked IPs' 
    }, { status: 500 });
  }
}

// DELETE: Unblock IP
export async function DELETE(request: NextRequest) {
  // 🔒 AUTH CHECK
  const authResult = await requireAuth();
  if (isAuthError(authResult)) {
    return authResult;
  }
  
  try {
    const { ip, password } = await request.json();
    
    // Extra password check
    if (password !== process.env.ADMIN_CLEANUP_PASSWORD) {
      console.warn('⚠️ Invalid password attempt');
      return NextResponse.json({ 
        success: false,
        error: 'Invalid password' 
      }, { status: 401 });
    }
    
    await connectDB();
    
    const result = await BlockedIP.deleteOne({ ip });
    
    if (result.deletedCount === 0) {
      return NextResponse.json({ 
        success: false,
        error: 'IP not found' 
      }, { status: 404 });
    }
    
    console.log(`✅ Unblocked IP: ${ip}`);
    
    return NextResponse.json({ 
      success: true, 
      message: `Successfully unblocked ${ip}`,
      ip
    }, { status: 200 });
    
  } catch (error) {
    console.error('Error unblocking IP:', error);
    return NextResponse.json({ 
      success: false,
      error: 'Failed to unblock' 
    }, { status: 500 });
  }
}

// POST: Manual block
export async function POST(request: NextRequest) {
  // 🔒 AUTH CHECK
  const authResult = await requireAuth();
  if (isAuthError(authResult)) {
    return authResult;
  }
  
  try {
    const { ip, reason, password, permanent } = await request.json();
    
    // Extra password check
    if (password !== process.env.ADMIN_CLEANUP_PASSWORD) {
      console.warn('⚠️ Invalid password attempt');
      return NextResponse.json({ 
        success: false,
        error: 'Invalid password' 
      }, { status: 401 });
    }
    
    await connectDB();
    
    const expiresAt = permanent 
      ? new Date('2099-12-31')
      : new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
    
    await BlockedIP.findOneAndUpdate(
      { ip },
      {
        $set: {
          ip,
          reason: reason || 'Manual block by admin',
          blockType: 'manual',
          severity: 'high',
          blockedAt: new Date(),
          expiresAt,
          permanent: permanent || false,
          lastAttempt: new Date(),
        },
        $setOnInsert: {
          requestCount: 0,
          paths: [],
          attemptsSinceBlock: 0,
        }
      },
      { upsert: true, new: true }
    );
    
    console.log(`🚫 Blocked IP: ${ip}`);
    
    return NextResponse.json({ 
      success: true, 
      message: `Successfully blocked ${ip}`,
      ip,
      permanent
    }, { status: 200 });
    
  } catch (error) {
    console.error('Error blocking IP:', error);
    return NextResponse.json({ 
      success: false,
      error: 'Failed to block' 
    }, { status: 500 });
  }
}