import { NextRequest, NextResponse } from 'next/server';
import { writeFile, mkdir } from 'fs/promises';
import { join } from 'path';
import { randomUUID } from 'crypto';
import { verifyAdminFromRequest } from '@/lib/auth';

const IMAGE_MAX_BYTES = 2 * 1024 * 1024; // 2MB after client compression
const AUDIO_MAX_BYTES = 50 * 1024 * 1024;
const IMAGE_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp', 'image/gif']);
const AUDIO_TYPES = new Set(['audio/mpeg', 'audio/mp3', 'audio/wav', 'audio/x-wav', 'audio/mp4', 'audio/m4a']);

function extensionForType(type: string): string {
  if (type === 'image/jpeg') return 'jpg';
  if (type === 'audio/mpeg' || type === 'audio/mp3') return 'mp3';
  if (type === 'audio/wav' || type === 'audio/x-wav') return 'wav';
  if (type === 'audio/mp4' || type === 'audio/m4a') return 'm4a';
  return type.split('/')[1] || 'bin';
}

export async function POST(req: NextRequest) {
  if (!verifyAdminFromRequest(req)) {
    return NextResponse.json({ error: 'UNAUTHORIZED' }, { status: 401 });
  }

  try {
    const formData = await req.formData();
    const file = formData.get('file');
    const kind = String(formData.get('kind') || 'image');

    if (!file || !(file instanceof File)) {
      return NextResponse.json({ error: 'FILE_REQUIRED' }, { status: 400 });
    }

    const isAudio = kind === 'audio';
    const allowed = isAudio ? AUDIO_TYPES : IMAGE_TYPES;
    const maxBytes = isAudio ? AUDIO_MAX_BYTES : IMAGE_MAX_BYTES;

    if (!allowed.has(file.type)) {
      return NextResponse.json(
        {
          error: 'INVALID_FILE_TYPE',
          message: isAudio
            ? 'Upload an MP3, WAV, or M4A audio file.'
            : 'Upload a JPEG, PNG, WebP, or GIF image.',
        },
        { status: 400 }
      );
    }

    if (file.size > maxBytes) {
      return NextResponse.json(
        {
          error: 'FILE_TOO_LARGE',
          message: isAudio
            ? 'Audio files must be under 50MB.'
            : 'Images must be under 2MB. Try a smaller cover or compress before uploading.',
        },
        { status: 413 }
      );
    }

    const buffer = Buffer.from(await file.arrayBuffer());
    const ext = extensionForType(file.type);
    const filename = `${randomUUID()}.${ext}`;
    const folder = isAudio ? 'audio' : 'uploads';
    const publicDir = join(process.cwd(), 'public', folder);

    try {
      await mkdir(publicDir, { recursive: true });
      await writeFile(join(publicDir, filename), buffer);
      const url = `/${folder}/${filename}`;
      return NextResponse.json({ success: true, url }, { status: 201 });
    } catch (fsError) {
      console.error('Upload FS write failed:', fsError);
      // Do NOT fall back to multi-MB base64 — that causes 413 on album/product create.
      return NextResponse.json(
        {
          error: 'UPLOAD_FAILED',
          message: isAudio
            ? 'Could not save audio on this host. Place the file in public/audio and paste /audio/filename.mp3.'
            : 'Could not save image on this host. Use a public image URL (https://...) or a path like /nile_waves_album_art.jpg.',
        },
        { status: 500 }
      );
    }
  } catch (error: unknown) {
    console.error('Admin upload error:', error);
    return NextResponse.json({ error: 'INTERNAL_SERVER_ERROR' }, { status: 500 });
  }
}
