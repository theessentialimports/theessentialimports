import './globals.css';
import { ReactNode } from 'react';
import { Navbar } from '../components/Navbar';

export const metadata = {
  title: 'theessentialImports | Premium Essential, Carrier & Luxury Oils',
  description: 'Professional supplier of premium essential, carrier, and luxury oils.'
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className="h-full scroll-smooth">
      <head>
        <meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover" />
      </head>
      <body className="min-h-full flex flex-col">
        <Navbar />
        <main role="main" className="flex-1 w-full max-w-6xl mx-auto px-4 sm:px-5 md:px-6 lg:px-8 py-6 md:py-8 lg:py-10">
          {children}
        </main>
        <footer role="contentinfo" className="border-t mt-8 md:mt-16 py-6 md:py-8 text-xs md:text-sm text-center text-brand-dark/70 px-4">
          © {new Date().getFullYear()} theessentialImports. All rights reserved.
        </footer>
      </body>
    </html>
  );
}
