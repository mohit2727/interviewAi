import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Interview AI — Admin & Governance Portal',
  description: 'Enterprise control panel for candidate oversight, question banks, course content, and AI model parameters.',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-app text-zincText-primary antialiased">
        {children}
      </body>
    </html>
  );
}
