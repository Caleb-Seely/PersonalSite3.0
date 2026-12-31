'use client';

import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { Menu, X } from 'lucide-react';
import { tw, transitions } from '@/app/styles/theme/utils';
import { trackNavigationClick, trackResumeDownload } from './google-analytics';

interface NavLink {
  href: string;
  label: string;
  target?: string;
  rel?: string;
}

interface NavMenuProps {
  links: NavLink[];
}

const NavMenu: React.FC<NavMenuProps> = ({ links }) => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  // Close the menu on a press anywhere outside it. The toggle button is
  // excluded because its own click handler already closes the menu.
  useEffect(() => {
    if (!isMenuOpen) return;

    const handlePointerDown = (e: PointerEvent) => {
      const target = e.target as Node;
      if (menuRef.current?.contains(target) || buttonRef.current?.contains(target)) return;
      setIsMenuOpen(false);
    };

    // Capture phase, so page content that stops propagation can't block it.
    document.addEventListener('pointerdown', handlePointerDown, true);
    return () => document.removeEventListener('pointerdown', handlePointerDown, true);
  }, [isMenuOpen]);

  return (
    <>
      {/* Fixed Navigation */}
      <div className={`fixed top-0 w-full p-4 flex justify-between items-center z-40 `}>
        <div className={`text-2xl font-bold ${tw.text('accent')}`}>CS</div>
        <button
          ref={buttonRef}
          onClick={() => setIsMenuOpen(!isMenuOpen)}
          onKeyDown={(e) => {
            if (e.key === 'Escape' && isMenuOpen) {
              setIsMenuOpen(false);
            }
          }}
          className={`z-50 ${tw.text('text')} focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:ring-offset-2 focus:ring-offset-black rounded`}
          aria-label={isMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
          aria-expanded={isMenuOpen}
        >
          {isMenuOpen ? <X size={24} /> : <Menu size={24} />}
        </button>
      </div>

      {/* Menu Items */}
      {isMenuOpen && (
        <div
          ref={menuRef}
          className={`fixed top-16 right-4 ${tw.bg('primary')} ${tw.bgWithOpacity('primary', 'heavy')} z-40 rounded-lg shadow-lg p-4`}
          role="navigation"
          aria-label="Main navigation"
          onKeyDown={(e) => {
            if (e.key === 'Escape') {
              setIsMenuOpen(false);
            }
          }}
        >
          <nav className={`${tw.text('text')} text-l space-y-1`}>
            {links.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className={`block py-1 px-2 rounded ${tw.hoverBg('hover')} ${transitions.color}`}
                target={link.target}
                rel={link.rel}
                onMouseEnter={() => {
                  // Preload Hayward banner when hovering over Pacing nav item
                  if (link.label === 'Pacing') {
                    const img = new window.Image();
                    img.src = '/img/Hayward_Banner.webp';
                  }
                }}
                onClick={() => {
                  if (link.label === 'Resume') {
                    trackResumeDownload()
                  } else {
                    trackNavigationClick(link.label.toLowerCase(), 'nav_menu')
                  }
                  setIsMenuOpen(false)
                }}
              >
                {link.label}
              </Link>
            ))}
          </nav>
        </div>
      )}
    </>
  );
};

export default NavMenu;
