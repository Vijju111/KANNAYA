import "./globals.css";

export const metadata = {
  title: "The Grand Birthday Kingdom • A Cinematic 3D First Birthday Experience",
  description: "Join the magical, world-class 3D celebration for Kannaya's 1st Birthday! Experience a premium digital kingdom filled with memories, wishes, butterflies, and giant birthday cake celebration systems.",
  openGraph: {
    title: "The Grand Birthday Kingdom • 1st Birthday Space Adventure",
    description: "Welcome to the world-class cinematic 3D celebration for Kannaya's first orbit around the sun!",
    type: "website",
    images: [
      {
        url: "https://images.unsplash.com/photo-1530103862676-de8c9debad1d?q=80&w=1200",
        width: 1200,
        height: 630,
        alt: "The Grand Birthday Kingdom"
      }
    ]
  },
  twitter: {
    card: "summary_large_image",
    title: "The Grand Birthday Kingdom",
    description: "Cinematic 3D First Birthday Celebration Experience",
    images: ["https://images.unsplash.com/photo-1530103862676-de8c9debad1d?q=80&w=1200"]
  }
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <head>
        <link rel="icon" href="data:image/svg+xml,<svg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 100 100%22><text y=%22.9em%22 font-size=%2290%22>👑</text></svg>" />
      </head>
      <body>{children}</body>
    </html>
  );
}
