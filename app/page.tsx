import { Header } from '@/components/header';
import { Footer } from '@/components/footer';
import BarberSpotlightClient from './client';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'BarberSpotlight - Find Your Perfect Barber',
  description: 'Discover great barbershops and book your next appointment.',
};

export default function LandingPage() {
  return (
    <div className="flex flex-col min-h-screen">
      <Header />
      <main className="flex-1">
        <BarberSpotlightClient />
      </main>
      <Footer />
    </div>
  );
}
