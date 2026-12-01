import React, { useState } from 'react';
import { Music, Send } from 'lucide-react';
import Image from "next/image";
import { trackSpotifyInteraction } from './google-analytics';

// Define interface for currently playing song
interface CurrentlyPlaying {
  albumArt: string;
  songName: string;
  artist: string;
  isPlaying?: boolean;
}

// v3 archive: the live Spotify feed is frozen to this snapshot.
// Swap in a song (and a local album-art path under /public) to change what the archive shows.
const ARCHIVED_SNAPSHOT: CurrentlyPlaying = {
  isPlaying: false,
  songName: "I'm not playing music right now.",
  artist: 'Spotify paused',
  albumArt: '/my-favicon/icon-emerald-30.webp',
};

const SpotifySection = () => {
  const [songInput, setSongInput] = useState('');
  const currentlyPlaying: CurrentlyPlaying | null = ARCHIVED_SNAPSHOT;
  const isLoading = false;
  const isSubmitting = false;
  const [submitMessage, setSubmitMessage] = useState('');

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSubmitMessage('Suggestions are closed. This is an archived version of the site.');
  };

  return (
   <section id="spotify" className="bg-gray-900 py-12 text-white">
     <div className="container mx-auto px-2 max-w-7xl">
       <div className="flex flex-col md:flex-row gap-8">
         {/* Currently Playing Section */}
         <div className="flex-1 bg-gray-800 rounded-lg p-8 shadow-lg border border-gray-700">
           <h3 className="text-xl font-semibold mb-6 flex items-center gap-2">
             <Music className="text-emerald-500" size={24} />
             Currently Playing
           </h3>
           {isLoading ? (
             <div className="flex items-center gap-6 animate-pulse">
               <div className="w-24 h-24 bg-gray-700 rounded-md"></div>
               <div className="flex-1 space-y-3">
                 <div className="h-5 bg-gray-700 rounded w-3/4"></div>
                 <div className="h-4 bg-gray-700 rounded w-1/2"></div>
               </div>
             </div>
           ) : currentlyPlaying ? (
             <div className="flex items-center gap-6">
               {currentlyPlaying.albumArt && (
                 <Image
                   src={currentlyPlaying.albumArt}
                   alt="Album Art"
                   width={96}
                   height={96}
                   className="rounded-md shadow-md flex-shrink-0"
                 />
               )}
               <div className="min-w-0">
                 <p className="font-medium text-white text-lg truncate">{currentlyPlaying.songName}</p>
                 <p className="text-gray-400 text-base mt-1 truncate">{currentlyPlaying.artist}</p>
               </div>
             </div>
           ) : null}
         </div>
 
         {/* Playlist Submission Section */}
         <div className="flex-1 bg-gray-800 rounded-lg p-8 shadow-lg border border-gray-700">
           <h2 className="text-2xl font-bold mb-6">
             Add to My{' '}
             <a
               href="https://open.spotify.com/playlist/2jlzrqaXQ9Y985JWRk1vlC?si=508f79d181c94bc8"
               target="_blank"
               rel="noopener noreferrer"
               className="text-emerald-500 hover:underline"
               onClick={() => trackSpotifyInteraction('playlist_click')}
             >
               Playlist
             </a>
           </h2>
           <form onSubmit={handleSubmit} className="space-y-6">
             <div className="relative">
               <label htmlFor="song-input" className="sr-only">
                 Enter song name or Spotify URL
               </label>
               <input
                 id="song-input"
                 type="text"
                 value={songInput}
                 onChange={(e) => setSongInput(e.target.value)}
                 placeholder="Enter song name or Spotify URL..."
                 className="w-full p-4 pr-12 rounded-lg border border-gray-700 bg-gray-700 text-white placeholder-gray-400 focus:ring-2 focus:ring-emerald-500 focus:border-transparent outline-none text-lg"
                 disabled={isSubmitting}
               />
               <button
                 type="submit"
                 disabled={isSubmitting}
                 className="absolute right-3 top-1/2 -translate-y-1/2 p-2 text-emerald-500 hover:text-emerald-400 disabled:opacity-50 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:ring-offset-2 focus:ring-offset-gray-700 rounded"
                 aria-label="Submit song suggestion"
               >
                 <Send size={24} />
               </button>
             </div>
             
             {submitMessage && (
               <p className={`text-center text-base ${submitMessage.includes('Error') || submitMessage.includes('Failed') ? 'text-red-500' : 'text-emerald-500'}`}>
                 {submitMessage}
               </p>
             )}
           </form>
           
           <p className="mt-6 text-base text-gray-400 text-center">
             Suggest a song to add to my public playlist!
           </p>
         </div>
       </div>
     </div>
   </section>
 );
};

export default SpotifySection;