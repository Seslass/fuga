import './globals.css';
export const metadata = { title: 'ФУГА 2026: премия Фублерни', robots: { index: false }, icons: { icon: '/assets/fish.webp' } };
export default function Layout({ children }) {
  return <html lang="ru"><head><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Unbounded:wght@500;800&family=Onest:wght@400;600&display=swap" /></head><body>{children}</body></html>;
}
