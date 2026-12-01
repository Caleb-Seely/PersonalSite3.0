import HeroLayout from '@/components/hero-layout';
import Image from 'next/image';

export default function Home() {
  return (
    <div className="min-h-screen w-fill">
      {/* Hero Image Section */}
      <div className="absolute inset-0 w-full h-screen z-10">
        <Image
          src="/img/hero-v4.jpg"
          alt="Blue hour at Paradise Park, Mt. Hood"
          fill
          className="object-cover"
          // Served as the original file: re-encoding adds visible blocking to the smooth sky
          unoptimized
          priority
          placeholder="blur"
          blurDataURL="data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAAoHBwgHBgoICAgLCgoLDhgQDg0NDh0VFhEYIx8lJCIfIiEmKzcvJik0KSEiMEExNDk7Pj4+JS5ESUM8SDc9Pjv/2wBDAQoLCw4NDhwQEBw7KCIoOzs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozv/wAARCAAIAAoDASIAAhEBAxEB/8QAFgABAQEAAAAAAAAAAAAAAAAAAAMG/8QAIBAAAQMCBwAAAAAAAAAAAAAAAAEDBQTSAgYRFlVxlP/EABUBAQEAAAAAAAAAAAAAAAAAAAID/8QAGBEAAwEBAAAAAAAAAAAAAAAAAAECUQP/2gAMAwEAAhEDEQA/AMbT5uhW9Exwjy9VCWld6wvAu+lLQCj6XoFE4f/Z"
          sizes="100vw"
        />
        {/* Fade the tree line into the black bio section below */}
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-[45%] bg-gradient-to-b from-transparent via-black/60 to-black" />
      </div>

      {/* Rest of the Page Content */}
      <HeroLayout />
    </div>
  );
}
