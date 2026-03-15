import type { Metadata } from "next";
import Navbar from "../components/Navbar";
/* eslint-disable */
export const metadata: Metadata = {
  title: "Integritetspolicy & Cookies",
  description: "Information om hur vi använder cookies och hanterar din personliga data.",
};

export default function IntegritetspolicyPage() {
  return (
    <div className="min-h-screen bg-white text-black">
      <Navbar/>
      <div className="max-w-4xl mt-20 md:mt-12 mx-auto px-4 sm:px-6 py-8 md:py-16">
        
        {/* Header */}
        <div className="mb-8 md:mb-12">
          <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold mb-3 md:mb-4">
            Integritetspolicy & Cookies
          </h1>
          <p className="text-gray-600 text-base sm:text-lg">
            Senast uppdaterad: {new Date().toLocaleDateString('sv-SE', { year: 'numeric', month: 'long', day: 'numeric' })}
          </p>
        </div>

        {/* Introduktion */}
        <section className="mb-8 md:mb-12">
          <p className="text-base sm:text-lg leading-relaxed text-gray-700">
            På CyberSajt.se värnar vi om din integritet och är transparenta med hur vi samlar in och använder data. 
            Denna policy förklarar vilka cookies vi använder och hur din information hanteras.
          </p>
        </section>

        {/* Vad är cookies */}
        <section className="mb-8 md:mb-12">
          <h2 className="text-xl sm:text-2xl font-bold mb-3 md:mb-4 border-b-2 border-green-500 pb-2">
            Vad är cookies?
          </h2>
          <p className="text-sm sm:text-base text-gray-700 leading-relaxed mb-4">
            Cookies är små textfiler som lagras på din enhet när du besöker en webbplats. De hjälper oss att 
            förbättra din upplevelse genom att komma ihåg dina preferenser och analysera hur sajten används.
          </p>
        </section>

        {/* Vilka cookies vi använder */}
        <section className="mb-8 md:mb-12">
          <h2 className="text-xl sm:text-2xl font-bold mb-3 md:mb-4 border-b-2 border-green-500 pb-2">
            Vilka cookies använder vi?
          </h2>
          
          {/* Nödvändiga cookies */}
          <div className="mb-6 md:mb-8">
            <h3 className="text-lg sm:text-xl font-semibold mb-2 md:mb-3 text-green-600">
              1. Nödvändiga cookies
            </h3>
            <p className="text-sm sm:text-base text-gray-700 leading-relaxed mb-3">
              Dessa cookies är nödvändiga för att webbplatsen ska fungera korrekt och kan inte stängas av.
            </p>
            <div className="bg-gray-50 p-3 sm:p-4 rounded-lg border border-gray-200">
              <p className="font-mono text-xs sm:text-sm"><strong>cookie-consent</strong></p>
              <p className="text-gray-600 text-xs sm:text-sm mt-1">Lagrar ditt val om cookie-samtycke</p>
              <p className="text-gray-500 text-xs mt-1">Giltighetstid: 365 dagar</p>
            </div>
          </div>

          {/* Analyticookies */}
          <div className="mb-6 md:mb-8">
            <h3 className="text-lg sm:text-xl font-semibold mb-2 md:mb-3 text-green-600">
              2. Analyticookies
            </h3>
            <p className="text-sm sm:text-base text-gray-700 leading-relaxed mb-3">
              Vi använder Google Analytics för att förstå hur besökare interagerar med vår webbplats. 
              Dessa cookies samlar in anonym data om sidvisningar, sessioner och användarflöden.
            </p>
            <div className="bg-gray-50 p-3 sm:p-4 rounded-lg border border-gray-200 mb-3">
              <p className="font-mono text-xs sm:text-sm"><strong>_ga</strong></p>
              <p className="text-gray-600 text-xs sm:text-sm mt-1">Används för att särskilja användare</p>
              <p className="text-gray-500 text-xs mt-1">Giltighetstid: 2 år</p>
            </div>
            <div className="bg-gray-50 p-3 sm:p-4 rounded-lg border border-gray-200 mb-3">
              <p className="font-mono text-xs sm:text-sm"><strong>_ga_*</strong></p>
              <p className="text-gray-600 text-xs sm:text-sm mt-1">Används för att bevara sessionstillstånd</p>
              <p className="text-gray-500 text-xs mt-1">Giltighetstid: 2 år</p>
            </div>
          </div>

          {/* Vercel Analytics */}
          <div className="mb-6 md:mb-8">
            <h3 className="text-lg sm:text-xl font-semibold mb-2 md:mb-3 text-green-600">
              3. Prestandamätning
            </h3>
            <p className="text-sm sm:text-base text-gray-700 leading-relaxed mb-3">
              Vi använder Vercel Analytics för att mäta webbplatsens prestanda och laddningstider. 
              Denna data samlas in anonymt och använder inga cookies.
            </p>
            <div className="bg-gray-50 p-3 sm:p-4 rounded-lg border border-gray-200">
              <p className="font-mono text-xs sm:text-sm"><strong>Vercel Analytics</strong></p>
              <p className="text-gray-600 text-xs sm:text-sm mt-1">Privacy-first analytics utan cookies</p>
              <p className="text-gray-500 text-xs mt-1">Ingen personlig data lagras</p>
            </div>
          </div>
        </section>

        {/* Vad vi spårar */}
        <section className="mb-8 md:mb-12">
          <h2 className="text-xl sm:text-2xl font-bold mb-3 md:mb-4 border-b-2 border-green-500 pb-2">
            Vad spårar vi?
          </h2>
          <div className="space-y-3 sm:space-y-4 text-sm sm:text-base text-gray-700">
            <div className="flex items-start">
              <span className="text-green-500 mr-2 sm:mr-3 mt-1 flex-shrink-0">✓</span>
              <div>
                <strong>Sidvisningar:</strong> Vilka sidor du besöker och hur länge
              </div>
            </div>
            <div className="flex items-start">
              <span className="text-green-500 mr-2 sm:mr-3 mt-1 flex-shrink-0">✓</span>
              <div>
                <strong>Trafikskällor:</strong> Hur du hittade till vår webbplats (sökmotor, direktlänk, etc.)
              </div>
            </div>
            <div className="flex items-start">
              <span className="text-green-500 mr-2 sm:mr-3 mt-1 flex-shrink-0">✓</span>
              <div>
                <strong>Enhetsinformation:</strong> Webbläsare, operativsystem, skärmstorlek
              </div>
            </div>
            <div className="flex items-start">
              <span className="text-green-500 mr-2 sm:mr-3 mt-1 flex-shrink-0">✓</span>
              <div>
                <strong>Geografisk plats:</strong> Land och stad (baserat på IP-adress)
              </div>
            </div>
            <div className="flex items-start">
              <span className="text-green-500 mr-2 sm:mr-3 mt-1 flex-shrink-0">✓</span>
              <div>
                <strong>Prestanda:</strong> Laddningstider och Core Web Vitals
              </div>
            </div>
          </div>
        </section>

        {/* Vad vi INTE spårar */}
        <section className="mb-8 md:mb-12">
          <h2 className="text-xl sm:text-2xl font-bold mb-3 md:mb-4 border-b-2 border-red-500 pb-2">
            Vad vi INTE spårar
          </h2>
          <div className="space-y-3 sm:space-y-4 text-sm sm:text-base text-gray-700">
            <div className="flex items-start">
              <span className="text-red-500 mr-2 sm:mr-3 mt-1 flex-shrink-0">✗</span>
              <div>
                <strong>Personlig identifierbar information (PII)</strong> som namn, e-postadresser eller telefonnummer (om du inte frivilligt delar det via formulär)
              </div>
            </div>
            <div className="flex items-start">
              <span className="text-red-500 mr-2 sm:mr-3 mt-1 flex-shrink-0">✗</span>
              <div>
                <strong>Exakta IP-adresser</strong> - vi anonymiserar IP-data
              </div>
            </div>
            <div className="flex items-start">
              <span className="text-red-500 mr-2 sm:mr-3 mt-1 flex-shrink-0">✗</span>
              <div>
                <strong>Känslig personlig data</strong> som hälsoinformation, politiska åsikter eller religiös tillhörighet
              </div>
            </div>
          </div>
        </section>

        {/* Dina rättigheter */}
        <section className="mb-8 md:mb-12">
          <h2 className="text-xl sm:text-2xl font-bold mb-3 md:mb-4 border-b-2 border-green-500 pb-2">
            Dina rättigheter (GDPR)
          </h2>
          <p className="text-sm sm:text-base text-gray-700 leading-relaxed mb-4">
            Enligt GDPR har du rätt att:
          </p>
          <ul className="space-y-2 text-sm sm:text-base text-gray-700">
            <li className="flex items-start">
              <span className="text-green-500 mr-2 flex-shrink-0">•</span>
              Få information om vilken data vi samlar in
            </li>
            <li className="flex items-start">
              <span className="text-green-500 mr-2 flex-shrink-0">•</span>
              Begära radering av dina uppgifter
            </li>
            <li className="flex items-start">
              <span className="text-green-500 mr-2 flex-shrink-0">•</span>
              Återkalla ditt samtycke när som helst
            </li>
            <li className="flex items-start">
              <span className="text-green-500 mr-2 flex-shrink-0">•</span>
              Invända mot behandling av dina uppgifter
            </li>
          </ul>
        </section>

        {/* Hur du hanterar cookies */}
        <section className="mb-8 md:mb-12">
          <h2 className="text-xl sm:text-2xl font-bold mb-3 md:mb-4 border-b-2 border-green-500 pb-2">
            Hantera dina cookies
          </h2>
          <p className="text-sm sm:text-base text-gray-700 leading-relaxed mb-4">
            Du kan när som helst ändra dina cookie-inställningar genom att:
          </p>
          <div className="bg-green-50 border border-green-200 rounded-lg p-4 sm:p-6 mb-4">
            <p className="font-semibold mb-2 text-sm sm:text-base">1. Rensa cookies i din webbläsare</p>
            <p className="text-xs sm:text-sm text-gray-600 mb-4">
              Radera cookies genom din webbläsares inställningar. Detta tar bort alla cookies från vår sajt.
            </p>
            <p className="font-semibold mb-2 text-sm sm:text-base">2. Blockera framtida cookies</p>
            <p className="text-xs sm:text-sm text-gray-600">
              Konfigurera din webbläsare att blockera cookies. Observera att vissa funktioner kan påverkas.
            </p>
          </div>
        </section>
        {/* Hur vi använder din personliga data */}
        <section className="mb-8 md:mb-12">
          <h2 className="text-xl sm:text-2xl font-bold mb-3 md:mb-4 border-b-2 border-green-500 pb-2">
            Hur vi använder dina personuppgifter
          </h2>
          <p className="text-sm sm:text-base text-gray-700 leading-relaxed mb-4">
            När du delar personuppgifter med oss (t.ex. via nyhetsbrevsprenumeration, köp av tjänster eller kontaktformulär) 
            använder vi denna information för följande ändamål:
          </p>
          
          <div className="space-y-4">
            {/* Marknadsföring */}
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 sm:p-5">
              <h3 className="text-base sm:text-lg font-semibold mb-2 text-blue-700">
                📧 Marknadsföring och kommunikation
              </h3>
              <ul className="space-y-2 text-sm sm:text-base text-gray-700">
                <li className="flex items-start">
                  <span className="text-blue-500 mr-2 flex-shrink-0">•</span>
                  Skicka nyhetsbrev med cybersäkerhetstips och säkerhetsinformation
                </li>
                <li className="flex items-start">
                  <span className="text-blue-500 mr-2 flex-shrink-0">•</span>
                  Informera om nya tjänster och erbjudanden från CyberSajt
                </li>
                <li className="flex items-start">
                  <span className="text-blue-500 mr-2 flex-shrink-0">•</span>
                  Dela relevanta varningar om nya dataläckor och säkerhetshot
                </li>
                <li className="flex items-start">
                  <span className="text-blue-500 mr-2 flex-shrink-0">•</span>
                  Skicka riktade kampanjer baserat på dina intressen (om du samtyckt)
                </li>
              </ul>
            </div>

            {/* Upplysning */}
            <div className="bg-green-50 border border-green-200 rounded-lg p-4 sm:p-5">
              <h3 className="text-base sm:text-lg font-semibold mb-2 text-green-700">
                📚 Upplysning och utbildning
              </h3>
              <ul className="space-y-2 text-sm sm:text-base text-gray-700">
                <li className="flex items-start">
                  <span className="text-green-500 mr-2 flex-shrink-0">•</span>
                  Tillhandahålla utbildningsmaterial om cybersäkerhet
                </li>
                <li className="flex items-start">
                  <span className="text-green-500 mr-2 flex-shrink-0">•</span>
                  Informera om aktuella säkerhetstrender och hot
                </li>
                <li className="flex items-start">
                  <span className="text-green-500 mr-2 flex-shrink-0">•</span>
                  Dela guider och best practices för digital säkerhet
                </li>
                <li className="flex items-start">
                  <span className="text-green-500 mr-2 flex-shrink-0">•</span>
                  Upplysa om hur du skyddar dig mot identitetsstöld och bedrägerier
                </li>
              </ul>
            </div>

            {/* Tjänsteleverans */}
            <div className="bg-purple-50 border border-purple-200 rounded-lg p-4 sm:p-5">
              <h3 className="text-base sm:text-lg font-semibold mb-2 text-purple-700">
                🛠️ Leverans av tjänster
              </h3>
              <ul className="space-y-2 text-sm sm:text-base text-gray-700">
                <li className="flex items-start">
                  <span className="text-purple-500 mr-2 flex-shrink-0">•</span>
                  Genomföra och leverera beställda tjänster (t.ex. läckkontroller)
                </li>
                <li className="flex items-start">
                  <span className="text-purple-500 mr-2 flex-shrink-0">•</span>
                  Skicka orderbekräftelser och kvitton
                </li>
                <li className="flex items-start">
                  <span className="text-purple-500 mr-2 flex-shrink-0">•</span>
                  Tillhandahålla kundsupport och besvara dina frågor
                </li>
                <li className="flex items-start">
                  <span className="text-purple-500 mr-2 flex-shrink-0">•</span>
                  Förbättra våra tjänster baserat på feedback
                </li>
              </ul>
            </div>
          </div>

          <div className="bg-gray-100 border-l-4 border-green-500 p-4 sm:p-5 mt-6">
            <p className="text-sm sm:text-base text-gray-700">
              <strong>Rättslig grund (GDPR):</strong> Vi behandlar dina personuppgifter baserat på ditt samtycke 
              (när du prenumererar eller köper tjänster) samt vårt berättigade intresse att marknadsföra våra tjänster 
              och upplysa om cybersäkerhet.
            </p>
          </div>
        </section>

        {/* Nyhetsbrev och avprenumeration */}
        <section className="mb-8 md:mb-12">
          <h2 className="text-xl sm:text-2xl font-bold mb-3 md:mb-4 border-b-2 border-green-500 pb-2">
            Nyhetsbrev och avprenumeration
          </h2>
          
          <div className="bg-gradient-to-r from-green-50 to-blue-50 border border-green-200 rounded-lg p-5 sm:p-6 mb-6">
            <h3 className="text-lg sm:text-xl font-semibold mb-3 text-green-700">
              📬 Vårt nyhetsbrev
            </h3>
            <p className="text-sm sm:text-base text-gray-700 leading-relaxed mb-4">
              När du prenumererar på CyberSajts nyhetsbrev får du regelbundet information om:
            </p>
            <ul className="space-y-2 text-sm sm:text-base text-gray-700 mb-4">
              <li className="flex items-start">
                <span className="text-green-500 mr-2 flex-shrink-0">✓</span>
                Nya dataläckor som kan påverka dig
              </li>
              <li className="flex items-start">
                <span className="text-green-500 mr-2 flex-shrink-0">✓</span>
                Praktiska säkerhetstips och guider
              </li>
              <li className="flex items-start">
                <span className="text-green-500 mr-2 flex-shrink-0">✓</span>
                Aktuella cyberhot och hur du skyddar dig
              </li>
              <li className="flex items-start">
                <span className="text-green-500 mr-2 flex-shrink-0">✓</span>
                Exklusiva erbjudanden på våra tjänster
              </li>
            </ul>
            <p className="text-xs sm:text-sm text-gray-600 italic">
              Vi skickar endast relevanta och värdefulla nyhetsbrev. Ingen spam - vi lovar! 🙂
            </p>
          </div>

          <div className="bg-white border-2 border-orange-300 rounded-lg p-5 sm:p-6">
            <h3 className="text-lg sm:text-xl font-semibold mb-3 text-orange-600 flex items-center">
              <span className="mr-2">🔓</span>
              Så avslutar du din prenumeration
            </h3>
            <p className="text-sm sm:text-base text-gray-700 leading-relaxed mb-4">
              Du kan när som helst avsluta din prenumeration på vårt nyhetsbrev. Det är enkelt och går att göra på tre sätt:
            </p>

            <div className="space-y-4">
              {/* Metod 1 */}
              <div className="bg-gray-50 rounded-lg p-4 border-l-4 border-orange-400">
                <p className="font-semibold text-sm sm:text-base mb-2">
                  1️⃣ Via avprenumerationslänk i nyhetsbrevet
                </p>
                <p className="text-xs sm:text-sm text-gray-600">
                  Längst ner i varje nyhetsbrev finns en "Avprenumerera"-länk. Klicka på den så tas du omedelbart bort från vår e-postlista.
                </p>
              </div>

              {/* Metod 2 */}
              <div className="bg-gray-50 rounded-lg p-4 border-l-4 border-orange-400">
                <p className="font-semibold text-sm sm:text-base mb-2">
                  2️⃣ Mejla oss direkt
                </p>
                <p className="text-xs sm:text-sm text-gray-600 mb-2">
                  Skicka ett e-postmeddelande till:
                </p>
                <p className="font-mono text-sm sm:text-base bg-white px-3 py-2 rounded border border-gray-200 inline-block">
                  info@cybersajt.se
                </p>
                <p className="text-xs sm:text-sm text-gray-600 mt-2">
                  Skriv "Avprenumerera nyhetsbrev" i ämnesraden så tar vi bort dig inom 48 timmar.
                </p>
              </div>

              {/* Metod 3 */}
              <div className="bg-gray-50 rounded-lg p-4 border-l-4 border-orange-400">
                <p className="font-semibold text-sm sm:text-base mb-2">
                  3️⃣ Använd vårt kontaktformulär
                </p>
                <p className="text-xs sm:text-sm text-gray-600 mb-2">
                  Fyll i vårt kontaktformulär på webbplatsen och ange att du vill avsluta din prenumeration.
                </p>
                <a 
                  href="/kontakta" 
                  className="inline-block bg-orange-500 text-white px-4 py-2 rounded text-sm hover:bg-orange-600 transition-colors mt-2"
                >
                  Till kontaktformuläret →
                </a>
              </div>
            </div>

            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mt-4">
              <p className="text-xs sm:text-sm text-gray-700">
                <strong>📌 Observera:</strong> När du avslutar din prenumeration tar vi bort din e-postadress från vår 
                nyhetsbrevslista inom 48 timmar. Du kommer inte längre att få marknadsföringsutskick från oss. 
                Vi sparar dock kvitton och orderhistorik om du köpt tjänster från oss, enligt bokföringslagen.
              </p>
            </div>

            <div className="bg-green-50 border border-green-200 rounded-lg p-4 mt-4">
              <p className="text-xs sm:text-sm text-gray-700">
                <strong>✉️ Viktiga e-postmeddelanden:</strong> Även om du avprenumererar från nyhetsbrevet kommer vi 
                fortfarande att skicka viktiga transaktionella e-postmeddelanden som orderbekräftelser, kvitton och 
                leveransmeddelanden för tjänster du beställt.
              </p>
            </div>
          </div>
        </section>

        {/* Kontakt */}
        <section className="mb-8 md:mb-12">
          <h2 className="text-xl sm:text-2xl font-bold mb-3 md:mb-4 border-b-2 border-green-500 pb-2">
            Kontakta oss
          </h2>
          <p className="text-sm sm:text-base text-gray-700 leading-relaxed mb-4">
            Om du har frågor om vår integritetspolicy eller hur vi hanterar cookies, kontakta oss gärna:
          </p>
          <div className="bg-gray-50 p-4 sm:p-6 rounded-lg border border-gray-200">
            <p className="font-mono text-sm sm:text-base"><strong>CyberSajt.se</strong></p>
            <p className="text-gray-600 text-xs sm:text-sm mt-2 break-all">E-post: info@cybersajt.se</p>
          </div>
        </section>

        {/* Tillbaka-knapp */}
        <div className="mt-8 md:mt-12 pt-6 md:pt-8 border-t border-gray-200">
          <a 
            href="/" 
            className="inline-block bg-green-500 text-white px-5 sm:px-6 py-2.5 sm:py-3 rounded-lg text-sm sm:text-base font-semibold hover:bg-green-600 transition-colors"
          >
            ← Tillbaka till startsidan
          </a>
        </div>
      </div>
    </div>
  );
}