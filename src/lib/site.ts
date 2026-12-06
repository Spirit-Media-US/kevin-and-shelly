// CMS-content rebuild marker 2026-12-06 (footer socials from Sanity siteSettings)
import { sanityClient, urlFor } from './sanity';

export const SITE_NAME = 'Kevin and Shelly White';

export const NAV = [
  { label: 'Home', href: '/' },
  { label: 'Story', href: '/story/' },
  { label: 'Podcast', href: '/podcast/' },
  { label: 'Books', href: '/books/' },
  { label: 'Blog', href: '/blog/' },
];
// Footer-only links (FAQ added Kevin 2026-12-05; the header nav stays Home · Story · Podcast · Books · Blog).
export const FOOTER_NAV = [...NAV, { label: 'FAQ', href: '/faq/' }];

export async function getSettings() {
  return sanityClient.fetch(`*[_type == "siteSettings"][0]{
    siteName, tagline, seoDescription, logo, logoOnDark, ogImage, kevinEmail, shellyEmail, location,
    smpWordmark, smpIcon, fhbIcon, tblIcon,
    socials[]{label, url}
  }`);
}

// ─── Podcast episodes ───
// Episodes appear on the site once they have a title (Kevin 2026-10-15).
export const EPISODE_FILTER = `_type == "podcastEpisode" && defined(title) && defined(slug.current)`;
export const EPISODE_FIELDS = `title, "slug": slug.current, episodeNumber, season, releaseDate, youtubeUrl, thumbnail, description, seoDescription, scriptureRef, scriptureText, scriptureUrl, audioUrl, relatedLink`;

/** YouTube video id from any common link shape (watch?v=, youtu.be/, /shorts/, /embed/, /live/). */
export function youtubeId(url?: string): string | null {
  if (!url) return null;
  const m = /(?:youtu\.be\/|[?&]v=|\/(?:shorts|embed|live)\/)([\w-]{11})/.exec(url);
  return m ? m[1] : null;
}

/**
 * Episode thumbnail, always 16:9: YouTube's own once the episode has a YouTube link,
 * otherwise the 1920×1080 image uploaded in Sanity.
 */
export function episodeThumb(ep: any) {
  const id = youtubeId(ep.youtubeUrl);
  if (id) {
    return {
      src: `https://i.ytimg.com/vi/${id}/maxresdefault.jpg`,
      srcset: `https://i.ytimg.com/vi/${id}/sddefault.jpg 640w, https://i.ytimg.com/vi/${id}/maxresdefault.jpg 1280w`,
    };
  }
  if (!ep.thumbnail) return null;
  const u = (w: number) => urlFor(ep.thumbnail).width(w).height(Math.round((w * 9) / 16)).format('webp').quality(80).url();
  return { src: u(1280), srcset: `${u(640)} 640w, ${u(960)} 960w, ${u(1280)} 1280w` };
}

/** "November 2, 2026" from a Sanity date (no timezone shift). */
export const episodeDate = (d?: string) =>
  d ? new Date(`${d}T12:00:00Z`).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric', timeZone: 'UTC' }) : '';

// ─── Shared schema.org objects (SEO/OG audit 2026-12-05) ───
// The two Person entities, reused by the home page (Person JSON-LD) and story.astro (AboutPage.about),
// plus the BreadcrumbList builder and the meta-description trimmer. Never put an email address in schema.
export const ORIGIN = 'https://kevinandshelly.com';
export const STORY_URL = `${ORIGIN}/story/`;
// Kevin and Shelly together (no solo portraits in Sanity yet): the "Beloved on wall" home hero photo.
const PEOPLE_PHOTO = 'https://cdn.sanity.io/images/a53g9qeq/production/3644ceb6552aa8063c00f8219a5909fb82123ef3-1527x1020.jpg';
export const SMP_ORG = { '@type': 'Organization', name: 'Spirit Media Publishing', url: 'https://spiritmediapublishing.com' };
// Full Organization node for /story/ (pmseoaeo K&S audit 2026-12-05, findings 3 + 8): logo = the footer's SMP square logo.
export const SMP_ORG_FULL = {
  '@context': 'https://schema.org',
  ...SMP_ORG,
  logo: 'https://assets.spiritmediapublishing.com/spirit-media-publishing/smp-logo-square-512.png',
  sameAs: ['https://fathersheartbible.com', 'https://thebelieverslibrary.com'],
  founder: [{ '@type': 'Person', name: 'Kevin White' }, { '@type': 'Person', name: 'Shelly White' }],
};
// Entity disambiguation (same audit, finding 3): the SMP-family sites on each Person's sameAs.
const SMP_FAMILY = ['https://spiritmediapublishing.com', 'https://fathersheartbible.com', 'https://thebelieverslibrary.com'];

export const KEVIN = {
  '@type': 'Person',
  '@id': `${ORIGIN}/#person`,
  name: 'Kevin White',
  jobTitle: 'Christian author, podcast host and publisher',
  image: PEOPLE_PHOTO,
  description: "Kevin White is a beloved son of our Father, a Christian author and co-host of the Revived by Our Father's Love podcast. With his wife Shelly he leads Spirit Media Publishing, publisher of the Father's Heart Bible.",
  url: STORY_URL,
  worksFor: SMP_ORG,
  // Exactly the footer's social links (siteSettings.socials).
  sameAs: [
    'https://twitter.com/kevinwhiteus',
    'https://www.facebook.com/kevinwhite.usa',
    'https://www.instagram.com/kevinwhiteus/',
    'https://www.linkedin.com/in/kevinwhiteus/',
    'https://www.youtube.com/@kevinandshelly',
    ...SMP_FAMILY,
  ],
};

// Shelly sameAs: Facebook + Instagram supplied by Kevin 2026-12-05.
export const SHELLY = {
  '@type': 'Person',
  '@id': `${ORIGIN}/#shelly`,
  name: 'Shelly White',
  jobTitle: "Children's book author and podcast host",
  image: PEOPLE_PHOTO,
  description: "Shelly White is a beloved daughter of our Father. She writes funny Bible story books for children and co-hosts the Revived by Our Father's Love podcast with her husband Kevin. Together they lead Spirit Media Publishing.",
  url: STORY_URL,
  worksFor: SMP_ORG,
  sameAs: ['https://www.facebook.com/shelly.m.white.98', 'https://www.instagram.com/shellyluvskevin/', ...SMP_FAMILY],
};

/** BreadcrumbList JSON-LD: Home first, then each [name, root-relative path or absolute URL]. */
export function breadcrumbs(...items: [string, string][]) {
  const all: [string, string][] = [['Home', '/'], ...items];
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: all.map(([name, path], i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name,
      item: path.startsWith('http') ? path : `${ORIGIN}${path}`,
    })),
  };
}

/** Meta description fallback: whole text if ≤ max, else cut at the last word boundary with an ellipsis. */
export function trimDescription(text: string | undefined, max = 160): string {
  const t = (text ?? '').replace(/\s+/g, ' ').trim();
  if (t.length <= max) return t;
  const cut = t.slice(0, max - 1);
  return `${cut.slice(0, cut.lastIndexOf(' ')).replace(/[\s,;:.–—-]+$/, '')}…`;
}

/**
 * 1200x630 share image that shows the WHOLE picture letterboxed on charcoal (book covers, show art).
 * Built by hand: @sanity/image-url adds a rect= crop whenever width+height are both set, which cuts the
 * cover title even with fit('fill').
 */
export const ogFill = (img: any) => `${urlFor(img).url()}?w=1200&h=630&fit=fill&bg=1b1a19&fm=jpg&q=80`;

/**
 * Show listen links for the podcast pages, minus YouTube (Kevin 2026-12-05: "on podcast pages remove the youtube link
 * as it doesn't show anything of these podcast"). The Sanity data is kept; only the podcast templates hide it.
 */
export function podcastListenLinks(links?: { label?: string; url?: string }[]) {
  return (links ?? []).filter((l) => l?.url && !/(^|\.)(youtube\.com|youtu\.be)$/i.test(new URL(l.url).hostname));
}
