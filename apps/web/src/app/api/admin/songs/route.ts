import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@repo/database';
import { verifyAdminFromCookies } from '@/lib/auth';
import { revalidatePublicPages } from '@/lib/revalidate-public';

export async function POST(req: NextRequest) {
  try {
    if (!(await verifyAdminFromCookies())) {
      return NextResponse.json({ error: 'UNAUTHORIZED' }, { status: 401 });
    }

    const { albumId, title, trackNumber, audioUrl, durationSeconds } = await req.json();

    if (
      !albumId ||
      !title?.trim() ||
      typeof trackNumber !== 'number' ||
      !audioUrl?.trim() ||
      typeof durationSeconds !== 'number'
    ) {
      return NextResponse.json({ error: 'MISSING_OR_INVALID_FIELDS' }, { status: 400 });
    }

    if (!audioUrl.trim().startsWith('/audio/')) {
      return NextResponse.json(
        { error: 'INVALID_AUDIO_URL', message: 'Audio URL must start with /audio/' },
        { status: 400 }
      );
    }

    const album = await prisma.album.findUnique({ where: { id: albumId } });
    if (!album) {
      return NextResponse.json({ error: 'ALBUM_NOT_FOUND' }, { status: 404 });
    }

    const song = await prisma.song.create({
      data: {
        albumId,
        title: title.trim(),
        trackNumber,
        audioUrl: audioUrl.trim(),
        durationSeconds,
      },
    });

    revalidatePublicPages();
    return NextResponse.json({ success: true, song }, { status: 201 });
  } catch (error: unknown) {
    console.error('Failed to create song:', error);
    return NextResponse.json({ error: 'INTERNAL_SERVER_ERROR' }, { status: 500 });
  }
}

export async function PUT(req: NextRequest) {
  try {
    if (!(await verifyAdminFromCookies())) {
      return NextResponse.json({ error: 'UNAUTHORIZED' }, { status: 401 });
    }

    const { id, albumId, title, trackNumber, audioUrl, durationSeconds } = await req.json();

    if (
      !id ||
      !albumId ||
      !title?.trim() ||
      typeof trackNumber !== 'number' ||
      !audioUrl?.trim() ||
      typeof durationSeconds !== 'number'
    ) {
      return NextResponse.json({ error: 'MISSING_OR_INVALID_FIELDS' }, { status: 400 });
    }

    if (!audioUrl.trim().startsWith('/audio/')) {
      return NextResponse.json(
        { error: 'INVALID_AUDIO_URL', message: 'Audio URL must start with /audio/' },
        { status: 400 }
      );
    }

    const album = await prisma.album.findUnique({ where: { id: albumId } });
    if (!album) {
      return NextResponse.json({ error: 'ALBUM_NOT_FOUND' }, { status: 404 });
    }

    const song = await prisma.song.update({
      where: { id },
      data: {
        albumId,
        title: title.trim(),
        trackNumber,
        audioUrl: audioUrl.trim(),
        durationSeconds,
      },
    });

    revalidatePublicPages();
    return NextResponse.json({ success: true, song });
  } catch (error: unknown) {
    console.error('Failed to update song:', error);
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

    await prisma.song.delete({ where: { id } });

    revalidatePublicPages();
    return NextResponse.json({ success: true });
  } catch (error: unknown) {
    console.error('Failed to delete song:', error);
    return NextResponse.json({ error: 'INTERNAL_SERVER_ERROR' }, { status: 500 });
  }
}
