import { pageMetadata } from '@/lib/site';
export const metadata = {
  ...pageMetadata('Login', 'AfroNile account access.', '/login'),
  robots: { index: false, follow: false },
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
