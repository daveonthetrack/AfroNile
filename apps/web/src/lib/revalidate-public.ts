import { revalidatePath } from 'next/cache';

/** Public pages are cached (ISR); call after admin writes so changes show immediately. */
export function revalidatePublicPages() {
  revalidatePath('/', 'layout');
}
