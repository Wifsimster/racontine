import { randomUUID } from "node:crypto";
import { mkdir, readFile, rename, unlink, writeFile } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";
import { config } from "./config.js";
import { ImageDecodeError } from "./domain/errors.js";

const THUMB_MAX = 512;
const ORIGINAL_MAX = 2400;
const DECODE = { failOn: "error", limitInputPixels: 120_000_000 } as const;
const MAX_DECODES = 2;

let decoding = 0;
const waiting: (() => void)[] = [];

async function decode<T>(task: () => Promise<T>): Promise<T> {
  if (decoding >= MAX_DECODES)
    await new Promise<void>((resolve) => waiting.push(resolve));
  else decoding++;
  try {
    return await task();
  } catch (err) {
    throw new ImageDecodeError({ cause: err });
  } finally {
    const next = waiting.shift();
    if (next) next();
    else decoding--;
  }
}

async function writeAll(files: { path: string; data: Buffer }[]): Promise<void> {
  const pending = files.map((f) => ({ ...f, temp: `${f.path}.${randomUUID()}.tmp` }));
  try {
    for (const f of pending) await writeFile(f.temp, f.data, { flush: true });
    for (const f of pending) await rename(f.temp, f.path);
  } catch (err) {
    await Promise.allSettled(pending.map((f) => unlink(f.temp)));
    throw err;
  }
}

export type StoredImage = {
  originalPath: string;
  thumbPath: string;
  mime: string;
  width: number;
  height: number;
};

function absolute(relPath: string): string {
  const root = path.resolve(config.uploadsDir);
  const abs = path.resolve(root, relPath);
  if (abs !== root && !abs.startsWith(root + path.sep)) {
    throw new Error("chemin hors du dossier uploads");
  }
  return abs;
}

export function resolveUpload(relPath: string): string {
  return absolute(relPath);
}

export async function storeCarnetImage(input: Buffer): Promise<StoredImage> {
  const now = new Date();
  const dir = path.join(
    String(now.getUTCFullYear()),
    String(now.getUTCMonth() + 1).padStart(2, "0"),
  );
  const id = randomUUID();
  const originalRel = path.join(dir, `${id}.jpg`);
  const thumbRel = path.join(dir, `${id}_thumb.jpg`);

  await mkdir(absolute(dir), { recursive: true });

  const { normalized, thumb } = await decode(async () => {
    const normalized = await sharp(input, DECODE)
      .rotate()
      .resize(ORIGINAL_MAX, ORIGINAL_MAX, {
        fit: "inside",
        withoutEnlargement: true,
      })
      .jpeg({ quality: 88 })
      .toBuffer({ resolveWithObject: true });
    const thumb = await sharp(normalized.data)
      .resize(THUMB_MAX, THUMB_MAX, { fit: "inside", withoutEnlargement: true })
      .jpeg({ quality: 72 })
      .toBuffer();
    return { normalized, thumb };
  });

  try {
    await writeAll([
      { path: absolute(originalRel), data: normalized.data },
      { path: absolute(thumbRel), data: thumb },
    ]);
  } catch (err) {
    await deleteStored({ originalPath: originalRel, thumbPath: thumbRel });
    throw err;
  }

  return {
    originalPath: originalRel,
    thumbPath: thumbRel,
    mime: "image/jpeg",
    width: normalized.info.width,
    height: normalized.info.height,
  };
}

export async function rotateStoredImage(
  img: { originalPath: string; thumbPath: string | null },
  quarters: number,
): Promise<{ width: number; height: number }> {
  const q = (((Math.trunc(quarters) % 4) + 4) % 4) as 0 | 1 | 2 | 3;
  const angle = q * 90;

  const originalSource = await readFile(absolute(img.originalPath));
  const thumbSource = img.thumbPath
    ? await readFile(absolute(img.thumbPath))
    : null;

  const { original, thumb } = await decode(async () => ({
    original: await sharp(originalSource, DECODE)
      .rotate(angle)
      .jpeg({ quality: 88 })
      .toBuffer({ resolveWithObject: true }),
    thumb: thumbSource
      ? await sharp(thumbSource, DECODE)
          .rotate(angle)
          .jpeg({ quality: 72 })
          .toBuffer()
      : null,
  }));

  await writeAll([
    { path: absolute(img.originalPath), data: original.data },
    ...(thumb && img.thumbPath
      ? [{ path: absolute(img.thumbPath), data: thumb }]
      : []),
  ]);

  return { width: original.info.width, height: original.info.height };
}

export async function deleteStored(img: {
  originalPath: string;
  thumbPath: string;
}): Promise<void> {
  await Promise.allSettled([
    unlink(absolute(img.originalPath)),
    unlink(absolute(img.thumbPath)),
  ]);
}
