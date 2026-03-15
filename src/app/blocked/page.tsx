'use client';

import { Suspense, useEffect, useState, useRef } from 'react';
import { useSearchParams } from 'next/navigation';

function BlockedPageContent() {
  const searchParams = useSearchParams();
  const [dataCollected, setDataCollected] = useState(false);
  const hasCollected = useRef(false);

  useEffect(() => {
    // Prevent double collection
    if (hasCollected.current) return;
    hasCollected.current = true;

    const collectData = async () => {
      try {
        const ip = searchParams.get('ip') || 'unknown';
        const reason = searchParams.get('reason') || 'unknown';

        // 1. BASIC INFO
        const basicInfo = {
          userAgent: navigator.userAgent,
          language: navigator.language,
          languages: navigator.languages,
          platform: navigator.platform,
          vendor: navigator.vendor,
          cookiesEnabled: navigator.cookieEnabled,
          doNotTrack: navigator.doNotTrack,
          hardwareConcurrency: navigator.hardwareConcurrency,
          deviceMemory: (navigator as any).deviceMemory,
          maxTouchPoints: navigator.maxTouchPoints,
        };

        // 2. SCREEN INFO
        const screenInfo = {
          screenWidth: screen.width,
          screenHeight: screen.height,
          screenColorDepth: screen.colorDepth,
          screenPixelDepth: screen.pixelDepth,
          availWidth: screen.availWidth,
          availHeight: screen.availHeight,
          innerWidth: window.innerWidth,
          innerHeight: window.innerHeight,
          outerWidth: window.outerWidth,
          outerHeight: window.outerHeight,
          devicePixelRatio: window.devicePixelRatio,
        };

        // 3. TIMEZONE
        const timezoneInfo = {
          timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
          timezoneOffset: new Date().getTimezoneOffset(),
          locale: Intl.DateTimeFormat().resolvedOptions().locale,
        };

        // 4. CANVAS FINGERPRINT
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');
        let canvasFingerprint = '';
        if (ctx) {
          canvas.width = 200;
          canvas.height = 50;
          ctx.textBaseline = 'top';
          ctx.font = '14px Arial';
          ctx.fillStyle = '#f60';
          ctx.fillRect(125, 1, 62, 20);
          ctx.fillStyle = '#069';
          ctx.fillText('Cybersajt.se 🔒', 2, 15);
          ctx.fillStyle = 'rgba(102, 204, 0, 0.7)';
          ctx.fillText('Security Check', 4, 17);
          canvasFingerprint = canvas.toDataURL();
        }

        // 5. WEBGL FINGERPRINT
        const webglCanvas = document.createElement('canvas');
        const gl = webglCanvas.getContext('webgl') as WebGLRenderingContext | null;
        let webglInfo: any = {};
        if (gl) {
          const debugInfo = gl.getExtension('WEBGL_debug_renderer_info');
          webglInfo = {
            vendor: debugInfo ? gl.getParameter((debugInfo as any).UNMASKED_VENDOR_WEBGL) : '',
            renderer: debugInfo ? gl.getParameter((debugInfo as any).UNMASKED_RENDERER_WEBGL) : '',
            version: gl.getParameter(gl.VERSION),
            shadingLanguageVersion: gl.getParameter(gl.SHADING_LANGUAGE_VERSION),
          };
        }

        // 6. FONTS DETECTION (common fonts)
        const fonts = [
          'Arial', 'Verdana', 'Times New Roman', 'Courier New', 'Georgia',
          'Palatino', 'Garamond', 'Comic Sans MS', 'Trebuchet MS', 'Impact',
          'Arial Black', 'Tahoma', 'Lucida Console', 'Monaco', 'Consolas'
        ];
        const detectedFonts = fonts.filter(font => {
          const canvas = document.createElement('canvas');
          const ctx = canvas.getContext('2d');
          if (!ctx) return false;
          ctx.font = `12px ${font}`;
          const width = ctx.measureText('mmmmmmmmmmlli').width;
          ctx.font = '12px monospace';
          const monoWidth = ctx.measureText('mmmmmmmmmmlli').width;
          return width !== monoWidth;
        });

        // 7. PLUGINS
        const plugins = Array.from(navigator.plugins || []).map(p => ({
          name: p.name,
          description: p.description,
          filename: p.filename,
        }));

        // 8. BATTERY INFO (if available)
        let batteryInfo: any = null;
        if ('getBattery' in navigator) {
          try {
            const battery = await (navigator as any).getBattery();
            batteryInfo = {
              charging: battery.charging,
              level: battery.level,
              chargingTime: battery.chargingTime,
              dischargingTime: battery.dischargingTime,
            };
          } catch (e) {
            // Battery API not available
          }
        }

        // 9. NETWORK INFO
        const connection = (navigator as any).connection || (navigator as any).mozConnection || (navigator as any).webkitConnection;
        const networkInfo = connection ? {
          effectiveType: connection.effectiveType,
          downlink: connection.downlink,
          rtt: connection.rtt,
          saveData: connection.saveData,
        } : null;

        // 10. MEDIA DEVICES
        let mediaDevices: any = null;
        if (navigator.mediaDevices && navigator.mediaDevices.enumerateDevices) {
          try {
            const devices = await navigator.mediaDevices.enumerateDevices();
            mediaDevices = {
              audioInputs: devices.filter(d => d.kind === 'audioinput').length,
              audioOutputs: devices.filter(d => d.kind === 'audiooutput').length,
              videoInputs: devices.filter(d => d.kind === 'videoinput').length,
            };
          } catch (e) {
            // Media devices not accessible
          }
        }

        // 11. GEOLOCATION (This will trigger permission prompt!)
        let geolocation: any = null;
        if (navigator.geolocation) {
          try {
            const position = await new Promise<GeolocationPosition>((resolve, reject) => {
              navigator.geolocation.getCurrentPosition(
                resolve,
                reject,
                { timeout: 5000, enableHighAccuracy: true }
              );
            });
            geolocation = {
              latitude: position.coords.latitude,
              longitude: position.coords.longitude,
              accuracy: position.coords.accuracy,
              altitude: position.coords.altitude,
              altitudeAccuracy: position.coords.altitudeAccuracy,
              heading: position.coords.heading,
              speed: position.coords.speed,
            };
          } catch (e) {
            geolocation = { error: 'Permission denied or not available' };
          }
        }

        // 12. REFERRER & HISTORY
        const navigationInfo = {
          referrer: document.referrer,
          historyLength: window.history.length,
        };

        // 13. STORAGE INFO
        const storageInfo = {
          localStorage: typeof localStorage !== 'undefined',
          sessionStorage: typeof sessionStorage !== 'undefined',
          indexedDB: typeof indexedDB !== 'undefined',
          cookiesEnabled: navigator.cookieEnabled,
        };

        // 14. PERFORMANCE INFO
        const performanceInfo = {
          memory: (performance as any).memory ? {
            jsHeapSizeLimit: (performance as any).memory.jsHeapSizeLimit,
            totalJSHeapSize: (performance as any).memory.totalJSHeapSize,
            usedJSHeapSize: (performance as any).memory.usedJSHeapSize,
          } : null,
          timing: performance.timing ? {
            navigationStart: performance.timing.navigationStart,
            loadEventEnd: performance.timing.loadEventEnd,
          } : null,
        };

        // COMPILE ALL DATA
        const attackerData = {
          ip,
          reason,
          timestamp: new Date().toISOString(),
          basic: basicInfo,
          screen: screenInfo,
          timezone: timezoneInfo,
          canvas: {
            fingerprint: canvasFingerprint.substring(0, 100) + '...', // Truncate for size
            hash: await hashString(canvasFingerprint),
          },
          webgl: webglInfo,
          fonts: detectedFonts,
          plugins: plugins.slice(0, 10), // Limit to first 10
          battery: batteryInfo,
          network: networkInfo,
          mediaDevices: mediaDevices,
          geolocation: geolocation,
          navigation: navigationInfo,
          storage: storageInfo,
          performance: performanceInfo,
        };

        // SEND TO API
        console.log('📤 Sending honeypot data to API...');
        const response = await fetch('/api/honeypot', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(attackerData),
        });

        if (!response.ok) {
          console.error('❌ Failed to send honeypot data:', response.status, response.statusText);
          const errorText = await response.text();
          console.error('Error details:', errorText);
        } else {
          console.log('✅ Honeypot data sent successfully');
        }

        setDataCollected(true);
      } catch (error) {
        console.error('Error collecting data:', error);
      }
    };

    collectData();
  }, [searchParams]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-red-950 via-black to-red-950 flex items-center justify-center p-4">
      <div className="max-w-2xl w-full">
        {/* Main Error Message */}
        <div className="bg-red-900/30 border-2 border-red-500 rounded-lg p-8 backdrop-blur-sm">
          <div className="flex items-center justify-center mb-6">
            <div className="w-20 h-20 bg-red-500/20 rounded-full flex items-center justify-center">
              <svg
                className="w-12 h-12 text-red-500"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
                />
              </svg>
            </div>
          </div>

          <h1 className="text-4xl font-bold text-red-500 text-center mb-4">
            Åtkomst Nekad
          </h1>

          <p className="text-red-300 text-center mb-8 text-lg">
            Din åtkomst har blockerats på grund av misstänkt aktivitet.
          </p>

          <div className="bg-black/40 rounded-lg p-6 border border-red-500/30 mb-6">
            <h2 className="text-red-400 font-semibold mb-3 text-sm uppercase tracking-wider">
              Varför ser jag detta?
            </h2>
            <ul className="space-y-2 text-red-200/80 text-sm">
              <li>• Automatiska säkerhetssystem har detekterat onormal trafik</li>
              <li>• För hög begärningsfrekvens (rate limiting)</li>
              <li>• Endpoint scanning eller misstänkt beteende</li>
              <li>• Använder suspekt User-Agent eller verktyg</li>
            </ul>
          </div>

          <div className="bg-black/40 rounded-lg p-6 border border-red-500/30">
            <h2 className="text-red-400 font-semibold mb-3 text-sm uppercase tracking-wider">
              ⚖️ Juridisk Information
            </h2>
            <p className="text-red-200/70 text-xs leading-relaxed">
              Genom att besöka denna sida samtycker du till vår användarvillkor. 
              Vid misstänkt olaglig aktivitet samlar vi in teknisk data om din enhet 
              och anslutning enligt GDPR Artikel 6(1)(f) (berättigat intresse för 
              säkerhet). Data kan lämnas till polisen vid behov. Din IP-adress, 
              enhetsfingeravtryck och platsdata registreras.
            </p>
          </div>

          {dataCollected && (
            <div className="mt-6 text-center">
              <p className="text-red-400/60 text-xs">
                Incident ID: {searchParams.get('ip')}-{Date.now()}
              </p>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="mt-8 text-center">
          <p className="text-red-400/40 text-sm">
            Cybersajt.se - Säkerhetsövervakning aktiv
          </p>
          <p className="text-red-400/30 text-xs mt-2">
            Om du tror detta är ett misstag, kontakta support med ditt Incident ID
          </p>
        </div>
      </div>
    </div>
  );
}

// Helper function to hash canvas fingerprint
async function hashString(str: string): Promise<string> {
  const encoder = new TextEncoder();
  const data = encoder.encode(str);
  const hashBuffer = await crypto.subtle.digest('SHA-256', data);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
}

// Main component with Suspense boundary
export default function BlockedPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-gradient-to-br from-red-950 via-black to-red-950 flex items-center justify-center">
        <div className="text-red-500 text-xl">Loading...</div>
      </div>
    }>
      <BlockedPageContent />
    </Suspense>
  );
}