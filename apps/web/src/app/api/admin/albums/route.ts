import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@repo/database';
import { verifyAdminFromCookies } from '@/lib/auth';
import { revalidatePublicPages } from '@/lib/revalidate-public';

export async function POST(req: NextRequest) {
  try {
    if (!(await verifyAdminFromCookies())) {
      return NextResponse.json({ error: 'UNAUTHORIZED' }, { status: 401 });
    }

    const { title, priceCents, releaseDate, coverImageUrl } = await req.json();

    if (!title?.trim() || typeof priceCents !== 'number' || !releaseDate || !coverImageUrl?.trim()) {
      return NextResponse.json({ error: 'MISSING_OR_INVALID_FIELDS' }, { status: 400 });
    }

    const cover = coverImageUrl.trim();
    if (cover.startsWith('data:')) {
      return NextResponse.json(
        {
          error: 'COVER_TOO_LARGE',
          message:
            'Inline image data is too large for album create. Upload a file locally or paste a short image path/URL (e.g. /nile_waves_album_art.jpg).',
        },
        { status: 413 }
      );
    }
    if (cover.length > 2048) {
      return NextResponse.json(
        {
          error: 'COVER_URL_TOO_LONG',
          message: 'Cover image URL is too long. Use a short path or https URL.',
        },
        { status: 400 }
      );
    }

    const firstArtist = await prisma.artist.findFirst();
    if (!firstArtist) {
      return NextResponse.json({ error: 'NO_ARTIST_FOUND' }, { status: 400 });
    }

    const parsedDate = new Date(releaseDate);
    if (Number.isNaN(parsedDate.getTime())) {
      return NextResponse.json({ error: 'INVALID_RELEASE_DATE' }, { status: 400 });
    }

    const album = await prisma.$transaction(async (tx) => {
      const created = await tx.album.create({
        data: {
          title: title.trim(),
          priceCents,
          releaseDate: parsedDate,
          coverImageUrl: cover,
          artistId: firstArtist.id,
        },
      });

      await tx.product.create({
        data: {
          type: 'VIP_EXPERIENCE',
          title: created.title,
          priceCents: created.priceCents,
          sku: `ALBUM_${created.id}`,
          stockQuantity: 999999,
          imageUrl: created.coverImageUrl,
        },
      });

      return created;
    });

    revalidatePublicPages();
    return NextResponse.json({ success: true, album }, { status: 201 });
  } catch (error: unknown) {
    console.error('Failed to create album:', error);
    return NextResponse.json({ error: 'INTERNAL_SERVER_ERROR' }, { status: 500 });
  }
}

export async function PUT(req: NextRequest) {
  try {
    if (!(await verifyAdminFromCookies())) {
      return NextResponse.json({ error: 'UNAUTHORIZED' }, { status: 401 });
    }

    const { id, title, priceCents, releaseDate, coverImageUrl } = await req.json();

    if (!id || !title?.trim() || typeof priceCents !== 'number' || !releaseDate || !coverImageUrl?.trim()) {
      return NextResponse.json({ error: 'MISSING_OR_INVALID_FIELDS' }, { status: 400 });
    }

    const cover = coverImageUrl.trim();
    if (cover.startsWith('data:')) {
      return NextResponse.json(
        {
          error: 'COVER_TOO_LARGE',
          message:
            'Inline image data is too large for album update. Upload a file locally or paste a short image path/URL.',
        },
        { status: 413 }
      );
    }
    if (cover.length > 2048) {
      return NextResponse.json(
        {
          error: 'COVER_URL_TOO_LONG',
          message: 'Cover image URL is too long. Use a short path or https URL.',
        },
        { status: 400 }
      );
    }

    const parsedDate = new Date(releaseDate);
    if (Number.isNaN(parsedDate.getTime())) {
      return NextResponse.json({ error: 'INVALID_RELEASE_DATE' }, { status: 400 });
    }

    const album = await prisma.$transaction(async (tx) => {
      const updated = await tx.album.update({
        where: { id },
        data: {
          title: title.trim(),
          priceCents,
          releaseDate: parsedDate,
          coverImageUrl: cover,
        },
      });

      await tx.product.updateMany({
        where: { sku: `ALBUM_${id}` },
        data: {
          title: updated.title,
          priceCents: updated.priceCents,
          imageUrl: updated.coverImageUrl,
        },
      });

      return updated;
    });

    revalidatePublicPages();
    return NextResponse.json({ success: true, album });
  } catch (error: unknown) {
    console.error('Failed to update album:', error);
    return NextResponse.json({ error: 'INTERNAL_SERVER_ERROR' }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  try {
    if (!(await verifyAdminFromCookies())) {
      return NextResponse.json({ error: 'UNAUTHORIZED' }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const id = searchParams.get('id');

    if (!id) {
      return NextResponse.json({ error: 'MISSING_ID' }, { status: 400 });
    }

    const albumProduct = await prisma.product.findUnique({
      where: { sku: `ALBUM_${id}` },
      select: { id: true },
    });

    if (albumProduct) {
      const orderItemCount = await prisma.orderItem.count({
        where: { productId: albumProduct.id },
      });
      if (orderItemCount > 0) {
        return NextResponse.json(
          {
            error: 'ALBUM_HAS_ORDERS',
            message: 'Cannot delete album because digital album orders already exist.',
          },
          { status: 400 }
        );
      }
    }

    await prisma.$transaction(async (tx) => {
      if (albumProduct) {
        await tx.product.delete({ where: { id: albumProduct.id } });
      }
      await tx.album.delete({ where: { id } });
    });

    revalidatePublicPages();
    return NextResponse.json({ success: true });
  } catch (error: unknown) {
    console.error('Failed to delete album:', error);
    return NextResponse.json({ error: 'INTERNAL_SERVER_ERROR' }, { status: 500 });
  }
}
