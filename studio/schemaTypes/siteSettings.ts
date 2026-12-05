export default {
  name: 'siteSettings',
  title: 'Site Settings',
  type: 'document',
  fields: [
    { name: 'siteName', title: 'Site Name', type: 'string', initialValue: 'Kevin and Shelly' },
    { name: 'tagline', title: 'Tagline', type: 'string' },
    { name: 'seoDescription', title: 'Default SEO Description', type: 'text', rows: 3 },
    { name: 'logo', title: 'Logo for light backgrounds (black)', type: 'image', fields: [{ name: 'alt', title: 'Alt Text', type: 'string' }] },
    { name: 'logoOnDark', title: 'Logo for dark backgrounds and over photos (white)', type: 'image', fields: [{ name: 'alt', title: 'Alt Text', type: 'string' }] },
    { name: 'ogImage', title: 'Default Share Image', type: 'image' },
    { name: 'kevinEmail', title: "Kevin's Email", type: 'string' },
    { name: 'shellyEmail', title: "Shelly's Email", type: 'string' },
    {
      name: 'socials', title: 'Social Links', type: 'array',
      of: [{ type: 'object', fields: [
        { name: 'label', title: 'Label', type: 'string' },
        { name: 'url', title: 'URL', type: 'url' },
      ] }],
    },
    { name: 'location', title: 'Location Line (footer)', type: 'string' },
    // Footer "Published by" block logos (Kevin 2026-12-05: every image loads from Sanity).
    { name: 'smpWordmark', title: 'Footer: Spirit Media Publishing wordmark', type: 'image', fields: [{ name: 'alt', title: 'Alt Text', type: 'string' }] },
    { name: 'smpIcon', title: 'Footer: Spirit Media Publishing icon', type: 'image', fields: [{ name: 'alt', title: 'Alt Text', type: 'string' }] },
    { name: 'fhbIcon', title: "Footer: Father's Heart Bible icon", type: 'image', fields: [{ name: 'alt', title: 'Alt Text', type: 'string' }] },
    { name: 'tblIcon', title: "Footer: The Believer's Library icon", type: 'image', fields: [{ name: 'alt', title: 'Alt Text', type: 'string' }] },
  ],
};
