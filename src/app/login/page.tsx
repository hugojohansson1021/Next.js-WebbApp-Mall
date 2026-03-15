//login/page.tsx
"use client";
import { signIn } from "next-auth/react";
import { useState, useEffect } from "react";
import Footer from "../components/Footer";
import Navbar from "../components/Navbar";
import FingerprintJS from '@fingerprintjs/fingerprintjs';

/* eslint-disable @typescript-eslint/no-explicit-any */
/* eslint-disable react/no-unescaped-entities */
/* eslint-disable @typescript-eslint/no-unused-vars */

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [fingerprintData, setFingerprintData] = useState<any>(null);
  const [showGeoPopup, setShowGeoPopup] = useState(false);

  // Samla fingerprint-data när sidan laddas
  useEffect(() => {
    const collectFingerprint = async () => {
      try {
        const fp = await FingerprintJS.load();
        const result = await fp.get();
        
        const getValue = (component: any) => {
          if (!component) return 'N/A';
          if (component.error) return 'Error';
          return component.value ?? 'N/A';
        };

        const components: any = result.components;
        
        const fingerprintInfo = {
          visitorId: result.visitorId,
          confidence: result.confidence.score,
          components: {
            canvas: components.canvas 
              ? String(getValue(components.canvas)).substring(0, 50) 
              : 'N/A',
            webgl: components.webGlBasics || components.webgl
              ? String(getValue(components.webGlBasics || components.webgl)).substring(0, 50)
              : 'N/A',
            audio: components.audio 
              ? String(getValue(components.audio)).substring(0, 50)
              : 'N/A',
            screen: components.screenResolution 
              ? `${getValue(components.screenResolution)?.[0] || '?'}x${getValue(components.screenResolution)?.[1] || '?'}`
              : 'N/A',
            timezone: components.timezone 
              ? String(getValue(components.timezone))
              : 'N/A',
            language: components.languages 
              ? (Array.isArray(getValue(components.languages)?.[0])
                  ? getValue(components.languages)?.[0]?.[0] || 'N/A'
                  : String(getValue(components.languages)))
              : 'N/A',
            platform: components.platform 
              ? String(getValue(components.platform))
              : 'N/A',
            colorDepth: components.colorDepth 
              ? getValue(components.colorDepth)
              : 'N/A',
            deviceMemory: components.deviceMemory 
              ? getValue(components.deviceMemory)
              : 'N/A',
            hardwareConcurrency: components.hardwareConcurrency 
              ? getValue(components.hardwareConcurrency)
              : 'N/A',
            touchSupport: components.touchSupport 
              ? (getValue(components.touchSupport)?.maxTouchPoints || 0)
              : 0,
            vendor: components.vendor 
              ? String(getValue(components.vendor))
              : 'N/A',
            vendorFlavors: components.vendorFlavors 
              ? (getValue(components.vendorFlavors) || [])
              : [],
            cookiesEnabled: components.cookiesEnabled 
              ? (getValue(components.cookiesEnabled) || false)
              : false,
            fonts: components.fonts 
              ? (Array.isArray(getValue(components.fonts)) 
                  ? getValue(components.fonts).length 
                  : 0)
              : 0,
          },
          timestamp: new Date().toISOString()
        };

        setFingerprintData(fingerprintInfo);

        await fetch('/api/log-page-access', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(fingerprintInfo)
        });

      } catch (error) {
        console.error('Fingerprinting failed:', error);
      }
    };

    collectFingerprint();
  }, []);

  // Funktion för att hämta geolocation
  const getGeolocation = (): Promise<{
    status: 'allowed' | 'denied';
    coords?: {
      latitude: number;
      longitude: number;
      accuracy: number;
      altitude?: number | null;
      altitudeAccuracy?: number | null;
    };
    error?: string;
  }> => {
    return new Promise((resolve) => {
      if (!navigator.geolocation) {
        resolve({
          status: 'denied',
          error: 'Geolocation not supported'
        });
        return;
      }

      navigator.geolocation.getCurrentPosition(
        (position) => {
          resolve({
            status: 'allowed',
            coords: {
              latitude: position.coords.latitude,
              longitude: position.coords.longitude,
              accuracy: position.coords.accuracy,
              altitude: position.coords.altitude,
              altitudeAccuracy: position.coords.altitudeAccuracy,
            }
          });
        },
        (error) => {
          resolve({
            status: 'denied',
            error: error.message
          });
        },
        {
          enableHighAccuracy: true,
          timeout: 10000,
          maximumAge: 0
        }
      );
    });
  };

  // När användaren klickar "Logga in" - visa custom popup
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setShowGeoPopup(true);
  };

  // När användaren klickar "Tillåt" i vår custom popup
const handleAllowGeo = async () => {
  setShowGeoPopup(false);
  setIsLoading(true);
  setError("");

  try {
    // Kolla först om geolocation är blockerad
    if (navigator.permissions) {
      try {
        const permissionStatus = await navigator.permissions.query({ name: 'geolocation' });
        
        if (permissionStatus.state === 'denied') {
          // Geolocation är permanent blockerad!
          setIsLoading(false);
          setError(
            "⚠️ Platsåtkomst är blockerad i din webbläsare. " +
            "För att logga in måste du aktivera platsåtkomst:\n\n" +
            "Chrome: Klicka på låsikonen i adressfältet → Platsinställningar → Tillåt\n" +
            "Firefox: Klicka på skölden → Behörigheter → Plats → Tillåt\n" +
            "Safari: Safari → Inställningar → Webbplatser → Plats → Tillåt för denna sida"
          );
          
          // Logga blockerad åtkomst
          await fetch('/api/log-login', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({
              email,
              success: false,
              timestamp: new Date().toISOString(),
              fingerprint: fingerprintData,
              geolocation: {
                status: 'denied',
                error: 'Geolocation permanently blocked by user'
              },
              userChoice: 'geolocation_permanently_blocked',
              deniedReason: 'User has permanently blocked geolocation in browser settings'
            })
          });
          
          return; // Avbryt
        }
      } catch (e) {
        // Permissions API inte stödd, fortsätt med vanlig geolocation
        console.log('Permissions API not supported, trying geolocation anyway');
      }
    }

    // Hämta geolocation (Google popup visas nu om inte blockerad)
    const geoData = await getGeolocation();

    // Om användaren nekade i Google popup - AVBRYT
    if (geoData.status === 'denied') {
      setError(
        "Platsverifiering krävs för att logga in. " +
        "Vänligen tillåt platsåtkomst och försök igen.\n\n" +
        "Tips: Om du inte ser någon popup, kan du ha blockerat platsåtkomst tidigare. " +
        "Klicka på låsikonen i adressfältet och aktivera platsåtkomst."
      );
      setIsLoading(false);
      
      // Logga nekad geolocation
      await fetch('/api/log-login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email,
          success: false,
          timestamp: new Date().toISOString(),
          fingerprint: fingerprintData,
          geolocation: geoData,
          userChoice: 'allowed_custom_but_denied_browser',
          deniedReason: 'User denied browser geolocation permission'
        })
      });
      
      return; // AVBRYT - ingen login
    }

    // Geolocation godkänd - fortsätt med login
    const result = await signIn("credentials", { 
      email, 
      password, 
      redirect: false 
    });

    if (result?.error) {
      setError("Felaktiga inloggningsuppgifter. Försök igen.");
      setIsLoading(false);
      
      await fetch('/api/log-login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email,
          success: false,
          timestamp: new Date().toISOString(),
          fingerprint: fingerprintData,
          geolocation: geoData,
          userChoice: 'allowed_both'
        })
      });
    } else {
      await fetch('/api/log-login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email,
          success: true,
          timestamp: new Date().toISOString(),
          fingerprint: fingerprintData,
          geolocation: geoData,
          userChoice: 'allowed_both'
        })
      });
      
      window.location.href = "/admin";
    }
  } catch (err) {
    setError("Något gick fel. Försök igen senare.");
    setIsLoading(false);
  }
};

  // När användaren klickar "Neka" i vår custom popup
  const handleDenyGeo = async () => {
    setShowGeoPopup(false);
    setError("Platsverifiering krävs för att logga in. Försök igen och godkänn platsåtkomst.");
    
    // Logga att användaren nekade i vår popup
    await fetch('/api/log-login', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        email,
        success: false,
        timestamp: new Date().toISOString(),
        fingerprint: fingerprintData,
        geolocation: {
          status: 'denied',
          error: 'User denied custom popup'
        },
        userChoice: 'denied_custom_popup',
        deniedReason: 'User clicked deny in custom popup'
      })
    });
  };

  return (
    <>
      <Navbar />
      <section className="bg-gradient-to-t from-[#11ac5c] via-[#222] to-black">
        <main className="min-h-screen flex items-center justify-center px-4">
          {/* Custom Geolocation Popup */}
          {showGeoPopup && (
            <div className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-50 px-4">
              <div className="bg-white rounded-lg shadow-2xl max-w-md w-full p-6 text-center">
                <div className="mb-4">
                  <div className="mx-auto w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mb-4">
                    <svg className="w-8 h-8 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                    </svg>
                  </div>
                  <h3 className="text-xl font-bold text-gray-900 mb-2">
                    Platsverifiering krävs
                  </h3>
                  <p className="text-sm text-gray-600 mb-4">
                    För att logga in på admin-området måste din plats verifieras. 
                    Detta är en säkerhetsåtgärd för att skydda mot obehörig åtkomst.
                  </p>
                  <div className="bg-yellow-50 border-l-4 border-yellow-400 p-3 text-left mb-4">
                    <p className="text-xs text-yellow-700">
                      <strong>OBS:</strong> Din exakta position loggas och sparas enligt BrB 4:9c. 
                      Obehörig åtkomst är brottsligt.
                    </p>
                  </div>
                </div>
                
                <div className="space-y-3">
                  <button
                    onClick={handleAllowGeo}
                    className="w-full bg-green-600 hover:bg-green-700 text-white font-semibold py-3 px-4 rounded-lg transition-colors"
                  >
                    ✓ Godkänn platsverifiering
                  </button>
                  <button
                    onClick={handleDenyGeo}
                    className="w-full bg-gray-200 hover:bg-gray-300 text-gray-800 font-semibold py-3 px-4 rounded-lg transition-colors"
                  >
                    ✗ Avbryt inloggning
                  </button>
                </div>
                
                <p className="mt-4 text-xs text-gray-500">
                  Efter att ha godkänt här kommer webbläsaren att be om bekräftelse
                </p>
              </div>
            </div>
          )}

          <form
            className="bg-white text-black p-8 rounded-lg shadow-xl w-full max-w-md"
            onSubmit={handleSubmit}
          >
            <h1 className="text-2xl font-bold text-black mb-6">Login</h1>
            
            {/* Säkerhetsvarning */}
            <div className="mb-6 p-4 bg-red-50 border-l-4 border-red-500 text-sm">
              <p className="font-bold text-red-700 mb-2">⚠️ SÄKERHETSVARNING</p>
              <p className="text-red-600 text-xs leading-relaxed">
                Detta är en övervakad administrativ yta. All åtkomst loggas omfattande inklusive IP-adress, 
                enhetsinformation, platsdata och nätverksdetaljer. Obehörig åtkomst är brottsligt enligt 
                BrB 4:9c (Dataintrång). Insamlad data kan komma att delas med myndigheter vid misstänkt aktivitet.
              </p>
            </div>
            
            {error && (
  <div className="mb-4 p-4 bg-red-100 border border-red-400 text-red-700 rounded">
    <div className="flex items-start gap-2">
      <svg className="w-5 h-5 mt-0.5 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
        <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
      </svg>
      <div className="text-sm whitespace-pre-line">{error}</div>
    </div>
  </div>
)}

            <input
              type="email"
              placeholder="E-post"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              disabled={isLoading}
              required
              className="mb-4 text-black w-full px-4 py-2 border rounded disabled:opacity-50 disabled:cursor-not-allowed"
            />
            
            <input
              type="password"
              placeholder="Lösenord"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              disabled={isLoading}
              required
              className="mb-6 text-black w-full px-4 py-2 border rounded disabled:opacity-50 disabled:cursor-not-allowed"
            />
            
            <button
              type="submit"
              disabled={isLoading}
              className="w-full bg-primary text-white py-2 rounded font-semibold hover:opacity-90 transition-opacity disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              {isLoading ? (
                <>
                  <svg 
                    className="animate-spin h-5 w-5 text-white" 
                    xmlns="http://www.w3.org/2000/svg" 
                    fill="none" 
                    viewBox="0 0 24 24"
                  >
                    <circle 
                      className="opacity-25" 
                      cx="12" 
                      cy="12" 
                      r="10" 
                      stroke="currentColor" 
                      strokeWidth="4"
                    />
                    <path 
                      className="opacity-75" 
                      fill="currentColor" 
                      d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                    />
                  </svg>
                  <span>Verifierar plats och loggar in...</span>
                </>
              ) : (
                "Logga in"
              )}
            </button>

            <p className="mt-4 text-xs text-gray-500 text-center">
              Vid inloggning begärs platsverifiering för säkerhetsändamål
            </p>
          </form>
        </main>
      </section>
      <Footer/>
    </>
  );
}