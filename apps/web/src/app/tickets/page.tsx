import { pageMetadata } from '@/lib/site';
import React from 'react';
import QRCode from 'qrcode';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { prisma } from '@repo/database';
import { TicketsClient } from './tickets-client';

export const revalidate = 0;

import { verifyToken } from '@repo/auth';
import { getJwtSecret } from '@/lib/env';

export default async function MyTicketsPage() {
  const token = cookies().get('token')?.value;

  if (!token) {
    redirect('/login?redirect=/tickets');
  }

  let userEmail = '';

  try {
    const decoded = verifyToken(token, getJwtSecret());
    if (decoded) {
      userEmail = decoded.email;
    }
  } catch (e) {
    console.error('Failed to parse cookies token in tickets page:', e);
    redirect('/login?redirect=/tickets');
  }

  if (!userEmail) {
    redirect('/login?redirect=/tickets');
  }

  // Fetch the user ID
  const user = await prisma.user.findUnique({
    where: { email: userEmail },
  });

  if (!user) {
    redirect('/login?redirect=/tickets');
  }

  // Fetch all user's tickets where the order status is PAID
  const tickets = await prisma.ticket.findMany({
    where: {
      orderItem: {
        order: {
          userId: user.id,
          status: { in: ['PAID', 'SHIPPED'] },
        },
      },
    },
    include: {
      event: true,
      orderItem: {
        include: {
          product: true,
        },
      },
    },
    orderBy: {
      event: {
        eventDate: 'asc',
      },
    },
  });

  const ticketsWithQr = await Promise.all(
    tickets.map(async (ticket) => ({
      ...ticket,
      qrCodeDataUrl: await QRCode.toDataURL(ticket.qrCodeHash, {
        width: 256,
        margin: 4,
        errorCorrectionLevel: 'M',
      }),
    })),
  );

  return (
    <div className="max-w-5xl mx-auto px-4 py-12">
      <TicketsClient tickets={ticketsWithQr} />
    </div>
  );
}

export const metadata = {
  ...pageMetadata('My Tickets', 'Access your AfroNile concert tickets.', '/tickets'),
  robots: { index: false, follow: false },
};
