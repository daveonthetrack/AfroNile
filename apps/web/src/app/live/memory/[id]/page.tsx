import React from 'react';
import { notFound } from 'next/navigation';
import { prisma } from '@repo/database';
import { BackingStatusCheck } from './backing-status-check';

export const revalidate = 0;

interface MemoryPageProps {
  params: { id: string };
  searchParams: { redirect_status?: string };
}

export default async function ConcertMemoryPage({ params, searchParams }: MemoryPageProps) {
  const contribution = await prisma.supportContribution.findUnique({
    where: { id: params.id },
  });

  if (!contribution) {
    notFound();
  }

  const initialStatus =
    contribution.stripeSessionId !== null
      ? 'PAID'
      : searchParams.redirect_status === 'failed'
        ? 'FAILED'
        : 'PENDING';

  return (
    <BackingStatusCheck
      contributionId={contribution.id}
      initialStatus={initialStatus}
      story={contribution.comment || ''}
    />
  );
}
