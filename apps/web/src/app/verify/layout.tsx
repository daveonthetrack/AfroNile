import { pageMetadata } from '@/lib/site';
export const metadata = {
  ...pageMetadata('Verify', 'AfroNile account access.', '/verify'),
  robots: { index: false, follow: false },
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
