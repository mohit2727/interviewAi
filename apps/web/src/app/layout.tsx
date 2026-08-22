import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Interview AI — Voice-First AI Career & Interview Preparation',
  description:
    'Simulate realistic technical and behavioral interviews with real-time AI voice turn-taking, live transcripts, answer evaluations, and personalized skill gap remediation.',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-app text-zincText-primary antialiased selection:bg-primary-soft selection:text-primary">
        {children}
      </body>
    </html>
  );
}
