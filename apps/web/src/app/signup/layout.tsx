import { pageMetadata } from '@/lib/site';
export const metadata = {
  ...pageMetadata('Signup', 'AfroNile account access.', '/signup'),
  robots: { index: false, follow: false },
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
