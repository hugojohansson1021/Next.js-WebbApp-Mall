'use client';
import { useState, useCallback, useEffect } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import { Sheet, SheetContent, SheetTrigger } from '@/components/ui/sheet';
import { Button } from '@/components/ui/button';

const Navbar: React.FC = () => {
  const [isScrollingDown, setIsScrollingDown] = useState(false);
  const [prevScrollPos, setPrevScrollPos] = useState(0);
  const router = useRouter();
  const pathname = usePathname();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleScroll = useCallback(() => {
    const currentScrollPos = window.pageYOffset;
    setIsScrollingDown(currentScrollPos > prevScrollPos);
    setPrevScrollPos(currentScrollPos);
  }, [prevScrollPos]);

  useEffect(() => {
    window.addEventListener('scroll', handleScroll);
    return () => {
      window.removeEventListener('scroll', handleScroll);
    };
  }, [handleScroll]);

  const handleLinkClick = useCallback(
    (id: string) => {
      const scrollMargin = 20;
      if (pathname === '/') {
        const targetElement = document.getElementById(id);
        if (targetElement) {
          window.scrollTo({
            top: targetElement.getBoundingClientRect().top + window.pageYOffset - scrollMargin,
            behavior: 'smooth',
          });
        }
      } else {
        router.push(`/#${id}`);
      }
    },
    [pathname, router]
  );

  useEffect(() => {
    if (typeof window !== 'undefined' && window.location.hash) {
      const targetElement = document.getElementById(window.location.hash.slice(1));
      if (targetElement) {
        const scrollMargin = 20;
        setTimeout(() => {
          window.scrollTo({
            top: targetElement.getBoundingClientRect().top + window.pageYOffset - scrollMargin,
            behavior: 'smooth',
          });
        }, 100);
      }
    }
  }, [pathname]);

  return (
    <nav
      className={`fixed top-0 w-full z-50 transition-transform duration-300 ${
        isScrollingDown ? '-translate-y-full' : 'translate-y-0'
      } bg-black text-white border-b border-black shadow-sm`}
    >
      <div className="container mx-auto flex items-center justify-between px-6 py-4">
        {/* Logo */}
        <Link href="/" className="flex items-center space-x-2">
          <Image src="/logo_wolf.png" alt="Logo" width={45} height={45} />
          <div className="flex flex-col">
            <span className="text-lg font-semibold text-white">Min Webbapp</span>
            <span className="text-[10px] text-gray-400">Tagline här</span>
          </div>
        </Link>

        {/* Desktop navigation */}
        <div className="hidden md:flex items-center space-x-6">
          <Button
            variant="ghost"
            className="text-white border-white"
            onClick={() => handleLinkClick('tjanster')}
          >
            Tjänster
          </Button>

          <Button
            variant="ghost"
            className="text-white border-white"
            onClick={() => router.push('/artiklar')}
          >
            Artiklar
          </Button>

          <Button
            variant="ghost"
            className="text-white border-white"
            onClick={() => handleLinkClick('contact')}
          >
            Kontakta oss
          </Button>
        </div>

        {/* Mobile navigation */}
        <div className="md:hidden">
          <Sheet open={mobileMenuOpen} onOpenChange={setMobileMenuOpen}>
            <SheetTrigger asChild>
              <Button variant="outline" className="border-white text-black text-2xl p-4 h-10 w-14">
                ☰
              </Button>
            </SheetTrigger>
            <SheetContent
              side="right"
              className="bg-black/90 backdrop-blur-ml text-white border-l-0 shadow-none touch-pan-y overflow-y-auto
                [&_[data-radix-sheet-close]]:text-4xl
                [&_[data-radix-sheet-close]]:text-white
                [&_[data-radix-sheet-close]]:hover:text-red-400
                [&_[data-radix-sheet-close]]:top-4
                [&_[data-radix-sheet-close]]:right-4
                [&_[data-radix-sheet-close]]:absolute"
              onTouchStart={(e) => e.stopPropagation()}
              onTouchMove={(e) => e.stopPropagation()}
            >
              <div className="mt-10 space-y-6 text-lg">
                <Button
                  variant="ghost"
                  className="text-white border-white text-xl w-full justify-start"
                  onClick={() => {
                    handleLinkClick('tjanster');
                    setMobileMenuOpen(false);
                  }}
                >
                  Tjänster
                </Button>

                <Button
                  variant="ghost"
                  className="text-white border-white text-xl w-full justify-start"
                  onClick={() => {
                    router.push('/artiklar');
                    setMobileMenuOpen(false);
                  }}
                >
                  Artiklar
                </Button>

                <Button
                  variant="ghost"
                  className="text-white border-white text-xl w-full justify-start"
                  onClick={() => {
                    handleLinkClick('contact');
                    setMobileMenuOpen(false);
                  }}
                >
                  Kontakta oss
                </Button>
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
