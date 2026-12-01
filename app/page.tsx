import HeroLayout from '@/components/hero-layout';
import Image from 'next/image';

export default function Home() {
  return (
    <div className="min-h-screen w-fill">
      {/* Hero Image Section */}
      <div className="absolute inset-0 w-full h-screen z-10">
        <Image
          src="/img/hero-v4.webp"
          alt="Blue hour from Mt. Hood, near Paradise Park"
          fill
          className="object-cover"
          priority
          placeholder="blur"
          blurDataURL="data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAAoHBwgHBgoICAgLCgoLDhgQDg0NDh0VFhEYIx8lJCIfIiEmKzcvJik0KSEiMEExNDk7Pj4+JS5ESUM8SDc9Pjv/2wBDAQoLCw4NDhwQEBw7KCIoOzs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozv/wAARCAAIAAoDASIAAhEBAxEB/8QAFgABAQEAAAAAAAAAAAAAAAAAAAMG/8QAIBAAAQMCBwAAAAAAAAAAAAAAAAEDBQTSAgYRFlVxlP/EABUBAQEAAAAAAAAAAAAAAAAAAAID/8QAGBEAAwEBAAAAAAAAAAAAAAAAAAECUQP/2gAMAwEAAhEDEQA/AMbT5uhW9Exwjy9VCWld6wvAu+lLQCj6XoFE4f/Z"
          sizes="100vw"
        />
      </div>

      {/* Rest of the Page Content */}
      <HeroLayout />
    </div>
  );
}
