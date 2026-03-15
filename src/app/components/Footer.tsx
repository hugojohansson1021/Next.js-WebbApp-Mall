import Link from "next/link";
import { Facebook, Linkedin, Mail } from "lucide-react";
import Image from 'next/image';

const Footer = () => {
  return (
    <footer className="bg-black text-white py-12 px-12">
      <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-4 gap-8 text-muted-foreground">
        {/* Company Info */}
        <div>
          <Link href="/login" className="flex items-center space-x-2">
            <Image src="/logo_wolf.png" alt="Logo" width={90} height={40} />
            <div className="flex flex-col">
              <span className="text-lg font-semibold text-white">Min Webbapp</span>
              <span className="text-[10px] text-gray-400">Tagline här</span>
            </div>
          </Link>
          <p className="mt-2 mr-4 text-sm text-white">
            Kort beskrivning av din webbapp.
          </p>
        </div>

        {/* Navigation */}
        <div>
          <h4 className="text-md font-semibold text-white">Navigation</h4>
          <ul className="mt-2 space-y-1 text-sm text-white">
            <li><Link href="/">Hem</Link></li>
            <li><Link href="/artiklar">Artiklar</Link></li>
            <li><Link href="/kontakta">Kontakta oss</Link></li>
          </ul>
        </div>

        {/* Legal */}
        <div>
          <h4 className="text-md font-semibold text-white">Juridiskt</h4>
          <ul className="mt-2 space-y-1 text-sm text-white">
            <li><Link href="/user-agreement">Användarvillkor</Link></li>
            <li><Link href="/integritetspolicy">Integritetspolicy</Link></li>
          </ul>
        </div>

        {/* Contact + Social */}
        <div>
          <h4 className="text-md font-semibold text-white">Kontakta</h4>
          <p className="mt-2 text-sm text-white">Email: info@example.com</p>
          <div className="flex space-x-4 mt-4 text-white">
            <a href="#"><Facebook className="h-5 w-5" /></a>
            <a href="#"><Linkedin className="h-5 w-5" /></a>
            <a href="mailto:info@example.com"><Mail className="h-5 w-5" /></a>
          </div>
        </div>
      </div>

      <div className="mt-12 text-center text-xs text-muted-foreground">
        &copy; {new Date().getFullYear()} Min Webbapp. All rights reserved.
      </div>
    </footer>
  );
};

export default Footer;
