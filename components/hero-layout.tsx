"use client";
import React, { useState, useEffect } from 'react';
import HomeDoorways from './home-doorways';
import Image from 'next/image';
import NavMenu from "../components/nav_menu";
import Footer from "@/components/footer";
import { colors} from '@/app/styles/colors';
import { trackDeviceType } from './google-analytics';
import { homeNavLinks } from '@/lib/navigation';

const welcomeMessages = [
  "Hi, I'm Caleb",
  "Building the future, one mile at a time",
  "Hey You",
  "This site was built with love",
  "This site was built with love, not sleep",
  "RUN",
  "Welcome to my home",
  "Let me out!",
  "Paradise Park, Mt. Hood",
];

interface TypeWriterProps {
    message: string; // Assuming message is a string
    onComplete: () => void; // Assuming onComplete is a function that takes no arguments and returns nothing
  }

const TypeWriter: React.FC<TypeWriterProps> = ({ message, onComplete }) => {
  const [displayText, setDisplayText] = useState('');
  const [isTyping, setIsTyping] = useState(true);
  const [isVisible, setIsVisible] = useState(true);

  useEffect(() => {
    let timeout: NodeJS.Timeout;
    
    if (isTyping && displayText.length < message.length) {
      timeout = setTimeout(() => {
        setDisplayText(message.substring(0, displayText.length + 1));
      }, 80);
    } else if (isTyping && displayText.length === message.length) {
      timeout = setTimeout(() => {
        setIsTyping(false);
      }, 2000);
    } else if (!isTyping && displayText.length > 0) {
      timeout = setTimeout(() => {
        setDisplayText(message.substring(0, displayText.length - 1));
      }, 80);
    } else if (!isTyping && displayText.length === 0) {
      timeout = setTimeout(() => {
        setIsVisible(false);
        if (onComplete) onComplete();
      }, 500);
    }

    return () => clearTimeout(timeout);
  }, [displayText, isTyping, message, onComplete]);

  if (!isVisible) return null;

  return (
    <div className="relative px-6 py-3 rounded-lg">
      <div className="text-4xl md:text-6xl font-bold text-white mb-4 font-serif min-h-[80px] [text-shadow:0_2px_12px_rgba(0,0,0,0.45)]">
        {displayText}
        <span className="inline-block w-[3px] h-8 bg-white ml-1 animate-[blink_1s_ease-in-out_infinite]">
        </span>
      </div>
    </div>
  );
};

const HeroLayout = () => {
  const [welcomeMessage, setWelcomeMessage] = useState("");
  const [showWelcome, setShowWelcome] = useState(true);

  useEffect(() => {
    const randomIndex = Math.floor(Math.random() * welcomeMessages.length);
    setWelcomeMessage(welcomeMessages[randomIndex]);
    
    // Track device type on homepage load
    trackDeviceType();
    
    // Preload Hayward banner after a few seconds for faster pacing page load
    const preloadTimer = setTimeout(() => {
      const img = new window.Image();
      img.src = '/img/Hayward_Banner.webp';
      // No need to do anything with the loaded image, it's now cached
    }, 3000); // Wait 3 seconds before preloading
    
    return () => clearTimeout(preloadTimer);
  }, []);

  return (
    <div className={`relative min-h-screen ${colors.primary} ${colors.text}`}>
      {/* Hero Image Section */}
      <div className="relative h-screen">
        
        {/* Welcome Text */}
        <div className="absolute top-1/3 left-1/2 transform -translate-x-1/2 -translate-y-1/2 z-20 text-center w-full px-4">
          {showWelcome && (
            <TypeWriter 
              message={welcomeMessage} 
              onComplete={() => setShowWelcome(false)}
            />
          )}
        </div>

        <NavMenu links={homeNavLinks} />

        {/* Floating headshot and tagline, sitting on the fade at the bottom of the hero */}
        <div className="absolute bottom-8 md:bottom-14 inset-x-0 z-20">
          <div className="container mx-auto max-w-5xl px-4 flex flex-col sm:flex-row sm:items-end gap-4 sm:gap-6">
            <div className="relative h-28 w-28 md:h-36 md:w-36 flex-shrink-0 rounded-full overflow-hidden ring-4 ring-black ring-offset-0 outline outline-1 outline-white/25 shadow-2xl">
              <Image
                src="/img/headshot-v4-circle.webp"
                alt="Caleb Seely"
                fill
                sizes="144px"
                priority
                style={{ objectFit: 'cover' }}
              />
            </div>
            <div className="max-w-2xl sm:pb-2">
              <p className="font-serif text-2xl md:text-3xl text-white [text-shadow:0_2px_12px_rgba(0,0,0,0.6)]">
                Rooted in Portland. Always chasing the next adventure.
              </p>
              <p className="mt-2 text-sm md:text-base text-zinc-300 [text-shadow:0_1px_8px_rgba(0,0,0,0.6)]">
                Software engineer and runner, collecting as many experience tokens as I can.
              </p>
            </div>
          </div>
        </div>

      </div>

      {/* Doorways: Now Playing, Pacing, Projects */}
      <HomeDoorways />

  {/* Footer */}
  <Footer />
</div>
);
};

export default HeroLayout;