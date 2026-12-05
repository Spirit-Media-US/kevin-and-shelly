import { createClient } from '@sanity/client';
import { createImageUrlBuilder } from '@sanity/image-url';

// Sanity project a53g9qeq (Kevin and Shelly). useCdn false so webhook rebuilds get fresh content.
export const sanityClient = createClient({
  projectId: 'a53g9qeq',
  dataset: 'production',
  useCdn: false,
  apiVersion: '2024-01-01',
});

const builder = createImageUrlBuilder(sanityClient);
export function urlFor(source: Parameters<typeof builder.image>[0]) {
  return builder.image(source);
}

/** Original pixel size from a Sanity image's asset id (image-<hash>-<W>x<H>-<ext>). */
export function assetDims(img: any): { w: number; h: number } | null {
  const m = /-(\d+)x(\d+)-/.exec(img?.asset?._ref ?? img?.asset?._id ?? '');
  return m ? { w: Number(m[1]), h: Number(m[2]) } : null;
}

/** Full-bleed / large-photo widths (Kevin 2026-12-05: heroes up to 2400w). */
export const WIDE_WIDTHS = [640, 960, 1280, 1600, 2000, 2400];

/**
 * Responsive Sanity image: src + srcset whose largest candidate is capped at what the original can give
 * (never upscaled; the cap itself is always a candidate). `ratio` = height / width for a fixed crop.
 */
export function responsive(img: any, opts: { ratio?: number; widths?: number[]; quality?: number; srcWidth?: number } = {}) {
  if (!img?.asset) throw new Error('responsive(): image has no Sanity asset');
  const { ratio, widths = WIDE_WIDTHS, quality = 80 } = opts;
  const d = assetDims(img);
  const max = d ? Math.floor(ratio ? Math.min(d.w, d.h / ratio) : d.w) : Math.max(...widths);
  const list = [...new Set([...widths.filter((w) => w < max), Math.min(max, Math.max(...widths))])].sort((a, b) => a - b);
  const url = (w: number) => {
    let b = urlFor(img).width(w);
    if (ratio) b = b.height(Math.round(w * ratio));
    return b.format('webp').quality(quality).url();
  };
  const srcW = Math.min(opts.srcWidth ?? 1280, list[list.length - 1]);
  return { src: url(srcW), srcset: list.map((w) => `${url(w)} ${w}w`).join(', '), maxWidth: list[list.length - 1], url };
}
