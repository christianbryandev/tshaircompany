import { Header } from '@/components/sections/Header';
import { Hero } from '@/components/sections/Hero';
import { Manifesto } from '@/components/sections/Manifesto';
import { SocialProof } from '@/components/sections/SocialProof';
import { Services } from '@/components/sections/Services';
import { Gallery } from '@/components/sections/Gallery';
import { Booking } from '@/components/sections/Booking';
import { Location } from '@/components/sections/Location';
import { InstagramStrip } from '@/components/sections/InstagramStrip';
import { FinalCTA } from '@/components/sections/FinalCTA';
import { Footer } from '@/components/sections/Footer';
import { MobileCTA } from '@/components/sections/MobileCTA';

export default function Page() {
  return (
    <>
      <Header />
      <main>
        <Hero />
        <Manifesto />
        <SocialProof />
        <Services />
        <Booking />
        <Gallery />
        <Location />
        <InstagramStrip />
        <FinalCTA />
      </main>
      <Footer />
      <MobileCTA />
    </>
  );
}
