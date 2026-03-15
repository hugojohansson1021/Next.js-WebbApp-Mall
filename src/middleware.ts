// middleware.ts
import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

interface TrackingRecord {
  count: number;
  resetTime: number;
  firstSeen: number;
  paths: Set<string>;
  // Separate tracking for sensitive vs normal paths
  sensitiveCount: number;
  sensitivePaths: Set<string>;
}

interface AttackPattern {
  totalRequests: number;
  startTime: number;
  lastAlertSent: number;
  autoBlocked: boolean;
}

// In-memory tracking
const endpointTracking = new Map<string, TrackingRecord>();
const attackPatterns = new Map<string, AttackPattern>();

// In-memory blocked IPs (synkar med API)
const blockedIPsCache = new Set<string>([]);

const WHITELISTED_IPS = new Set<string>([
  '127.0.0.1',
  '::1',
  'localhost',
]);

// Define sensitive paths that should trigger security monitoring
const SENSITIVE_PATH_PATTERNS = [
  /^\/api\//,      // All API endpoints
  /^\/admin/,      // All admin pages
];

// Balanced thresholds - protects against attacks without blocking legitimate customers
const AUTO_BLOCK_CONFIG = {
  CRITICAL_THRESHOLD: 25,        // 25 sensitive endpoint requests
  HIGH_THRESHOLD: 18,            // 18 sensitive endpoint requests (warning)
  MEDIUM_THRESHOLD: 12,          // 12 sensitive endpoint requests (info)
  ENDPOINT_SCAN_THRESHOLD: 15,   // 15 different sensitive endpoints (scanning detection)
  SUSTAINED_ATTACK_THRESHOLD: 35, // 35 total sensitive requests over time
};

function getClientIP(request: NextRequest): string {
  const forwarded = request.headers.get('x-forwarded-for');
  const realIP = request.headers.get('x-real-ip');
  
  if (forwarded) return forwarded.split(',')[0].trim();
  if (realIP) return realIP;
  return 'dev-localhost';
}

// Check if user is authenticated (logged in)
function isAuthenticated(request: NextRequest): boolean {
  // NextAuth JWT cookies - både development och production variants
  const devSessionToken = request.cookies.get('next-auth.session-token');
  const prodSessionToken = request.cookies.get('__Secure-next-auth.session-token');
  
  // If either session token exists, user is logged in
  if (devSessionToken || prodSessionToken) {
    console.log('🔓 User is authenticated (NextAuth JWT found)');
    return true;
  }
  
  return false;
}

// Check if path is sensitive (API or admin)
function isSensitivePath(path: string): boolean {
  return SENSITIVE_PATH_PATTERNS.some(pattern => pattern.test(path));
}

// Call API to block IP and send alert
async function blockIPViaAPI(
  ip: string,
  reason: string,
  severity: string,
  requestCount: number,
  paths: string[]
): Promise<void> {
  try {
    // Add to local cache immediately
    blockedIPsCache.add(ip);
    
    const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || 'https://example.com';
    
    // Call API to save to MongoDB and send Discord alert
    fetch(`${baseUrl}/api/security/block-ip`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        ip,
        reason,
        severity,
        requestCount,
        paths,
        internalSecret: process.env.INTERNAL_API_SECRET || 'change-me'
      })
    }).catch(err => {
      console.error('Failed to call block API:', err);
    });
    
    console.log(`🚫 AUTO-BLOCKED: ${ip} - ${reason}`);
  } catch (error) {
    console.error('Failed to block IP:', error);
  }
}

// Send alert via API
async function sendAlertViaAPI(data: {
  type: string;
  severity: string;
  ip: string;
  endpoint: string;
  details: string;
  requestCount?: number;
  paths?: string[];
  action?: string;
}): Promise<void> {
  try {
    const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || 'https://example.com';
    
    fetch(`${baseUrl}/api/security/alert`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        ...data,
        internalSecret: process.env.INTERNAL_API_SECRET || 'change-me'
      })
    }).catch(err => {
      console.error('Failed to send alert:', err);
    });
  } catch (error) {
    console.error('Failed to send alert:', error);
  }
}

function analyzeTraffic(ip: string, path: string, isSensitive: boolean): { record: TrackingRecord; pattern: AttackPattern } {
  const now = Date.now();
  const windowMs = 60000;
  
  let record = endpointTracking.get(ip);
  
  if (!record) {
    record = {
      count: 0,
      resetTime: now + windowMs,
      firstSeen: now,
      paths: new Set<string>(),
      sensitiveCount: 0,
      sensitivePaths: new Set<string>()
    };
    endpointTracking.set(ip, record);
  }
  
  // Always track total requests (for logging)
  record.count++;
  record.paths.add(path);
  
  // Only increment sensitive counters for API/admin endpoints
  if (isSensitive) {
    record.sensitiveCount++;
    record.sensitivePaths.add(path);
  }
  
  let pattern = attackPatterns.get(ip);
  
  if (!pattern) {
    pattern = {
      totalRequests: 0,
      startTime: now,
      lastAlertSent: 0,
      autoBlocked: false
    };
    attackPatterns.set(ip, pattern);
  }
  
  // Only count sensitive requests in pattern
  if (isSensitive) {
    pattern.totalRequests++;
  }
  
  // Log every 5 requests (showing both totals)
  if (record.count % 5 === 0) {
    console.log(`📊 ${ip}: ${record.count} total requests (${record.sensitiveCount} sensitive), ${record.sensitivePaths.size} sensitive paths`);
  }
  
  return { record, pattern };
}

function shouldTakeAction(ip: string, record: TrackingRecord, pattern: AttackPattern): {
  shouldAlert: boolean;
  shouldBlock: boolean;
  severity?: string;
  type?: string;
  details?: string;
  reason?: string;
} {
  const now = Date.now();
  
  // Use sensitiveCount instead of count for all checks
  
  // CRITICAL + AUTO-BLOCK
  if (record.sensitiveCount >= AUTO_BLOCK_CONFIG.CRITICAL_THRESHOLD && !pattern.autoBlocked) {
    console.log('🚨 CRITICAL - AUTO-BLOCKING (sensitive endpoints)');
    return {
      shouldAlert: true,
      shouldBlock: true,
      severity: 'critical',
      type: 'auto_blocked',
      details: `🚨 AUTO-BLOCKED: ${record.sensitiveCount} sensitive endpoint requests!`,
      reason: `Critical rate limit: ${record.sensitiveCount} sensitive requests`
    };
  }
  
  // Endpoint scanning (only sensitive paths)
  if (record.sensitivePaths.size >= AUTO_BLOCK_CONFIG.ENDPOINT_SCAN_THRESHOLD && !pattern.autoBlocked) {
    console.log('🔍 SCANNING - AUTO-BLOCKING (sensitive endpoints)');
    return {
      shouldAlert: true,
      shouldBlock: true,
      severity: 'critical',
      type: 'auto_blocked',
      details: `🚨 AUTO-BLOCKED: Endpoint scanning (${record.sensitivePaths.size} sensitive paths)`,
      reason: `Endpoint scanning: ${record.sensitivePaths.size} sensitive paths`
    };
  }
  
  // Sustained attack (only sensitive requests)
  if (pattern.totalRequests >= AUTO_BLOCK_CONFIG.SUSTAINED_ATTACK_THRESHOLD && !pattern.autoBlocked) {
    console.log('⚠️ SUSTAINED ATTACK - AUTO-BLOCKING (sensitive endpoints)');
    return {
      shouldAlert: true,
      shouldBlock: true,
      severity: 'critical',
      type: 'auto_blocked',
      details: `🚨 AUTO-BLOCKED: Sustained attack (${pattern.totalRequests} sensitive requests)`,
      reason: `Sustained attack: ${pattern.totalRequests} sensitive requests`
    };
  }
  
  // HIGH (warning only)
  if (record.sensitiveCount >= AUTO_BLOCK_CONFIG.HIGH_THRESHOLD && pattern.lastAlertSent < now - 600000) {
    console.log('🔴 HIGH threshold (sensitive endpoints)');
    return {
      shouldAlert: true,
      shouldBlock: false,
      severity: 'high',
      type: 'rate_limit',
      details: `⚠️ HIGH: ${record.sensitiveCount} sensitive requests. Approaching block threshold.`
    };
  }
  
  // MEDIUM (info only)
  if (record.sensitiveCount >= AUTO_BLOCK_CONFIG.MEDIUM_THRESHOLD && pattern.lastAlertSent < now - 900000) {
    console.log('🟠 MEDIUM threshold (sensitive endpoints)');
    return {
      shouldAlert: true,
      shouldBlock: false,
      severity: 'medium',
      type: 'suspicious',
      details: `🔍 Suspicious: ${record.sensitiveCount} sensitive requests total.`
    };
  }
  
  return { shouldAlert: false, shouldBlock: false };
}

export async function middleware(request: NextRequest) {
  const path = request.nextUrl.pathname;
  
  // Skip static files
  if (
    path.startsWith('/_next') ||
    path.startsWith('/static') ||
    path.match(/\.(ico|png|jpg|jpeg|svg|css|js|woff|woff2|ttf)$/)
  ) {
    return NextResponse.next();
  }

  const ip = getClientIP(request);
  
  // Whitelist
  if (WHITELISTED_IPS.has(ip)) {
    return NextResponse.next();
  }

  // Check if user is authenticated (logged in)
  const userIsAuthenticated = isAuthenticated(request);
  
  // If user is logged in, skip ALL security checks
  if (userIsAuthenticated) {
    console.log(`✅ AUTHENTICATED USER: ${ip} → ${path} (skipping security checks)`);
    return NextResponse.next();
  }

  // Check if blocked
  if (blockedIPsCache.has(ip)) {
    console.log(`🚫 BLOCKED IP: ${ip} → ${path} (403 Forbidden)`);
    return new NextResponse('Access Denied', { status: 403 });
  }

  // Check if this is a sensitive path
  const isSensitive = isSensitivePath(path);
  
  // Log sensitive requests
  if (isSensitive) {
    console.log(`🔐 SENSITIVE: ${ip} → ${path}`);
  }

  // Analyze traffic (only sensitive endpoints count towards blocking)
  const { record, pattern } = analyzeTraffic(ip, path, isSensitive);
  const action = shouldTakeAction(ip, record, pattern);
  
  if (action.shouldAlert && action.type && action.severity && action.details) {
    // Block if needed
    if (action.shouldBlock && action.reason) {
      pattern.autoBlocked = true;
      
      blockIPViaAPI(
        ip,
        action.reason,
        action.severity,
        record.sensitiveCount,
        Array.from(record.sensitivePaths)
      );
      
      pattern.lastAlertSent = Date.now();
      
      console.log(`🚫 AUTO-BLOCKING: ${ip} → 403 Forbidden`);
      return new NextResponse('Access Denied - Auto-blocked', { status: 403 });
    }
    
    // Just alert
    sendAlertViaAPI({
      type: action.type,
      severity: action.severity,
      ip,
      endpoint: path,
      details: action.details,
      requestCount: record.sensitiveCount,
      paths: Array.from(record.sensitivePaths),
      action: '👀 Monitoring'
    });
    
    pattern.lastAlertSent = Date.now();
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico|icon.png).*)']
}