export default {
  name: 'podcastShow',
  title: 'Podcast Show',
  type: 'document',
  fields: [
    { name: 'title', title: 'Show Title', type: 'string' },
    { name: 'tagline', title: 'Tagline', type: 'string' },
    { name: 'schedule', title: 'Schedule Line', type: 'string' },
    { name: 'description', title: 'Description', type: 'text', rows: 6 },
    { name: 'seoDescription', title: 'SEO description (optional)', type: 'text', rows: 3, description: 'Search/share description, 140-160 characters. Leave empty to use a shortened version of the first description paragraph.', validation: (Rule: any) => Rule.max(165) },
    { name: 'artwork', title: 'Show Artwork', type: 'image', fields: [{ name: 'alt', title: 'Alt Text', type: 'string' }] },
    {
      name: 'listenLinks', title: 'Listen / Follow Links', type: 'array',
      of: [{ type: 'object', fields: [
        { name: 'label', title: 'Label', type: 'string' },
        { name: 'url', title: 'URL', type: 'url' },
      ] }],
    },
  ],
};
