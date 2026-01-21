import type { Metadata } from 'next';

const metadata: Metadata = {
  title: 'BarberSpotlight - Find Your Perfect Barber',
  description: 'Discover great barbershops and book your next appointment.',
};

export function generateMetadata(): Metadata {
  return metadata;
}
