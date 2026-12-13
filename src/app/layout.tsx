import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'MotionLab Studio — Remotion + ElevenLabs Video Builder',
  description:
    'Prompt-driven vertical motion graphics studio powered by Antigravity Skills, Remotion, and ElevenLabs.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <body className="min-h-screen bg-[#050911] text-slate-100 antialiased">
        {children}
      </body>
    </html>
  );
}
