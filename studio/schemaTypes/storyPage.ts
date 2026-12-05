export default {
  name: 'storyPage',
  title: 'Story Page',
  type: 'document',
  fields: [
    { name: 'heading', title: 'Heading', type: 'string' },
    { name: 'heroImage', title: 'Hero Image', type: 'image', options: { hotspot: true }, fields: [{ name: 'alt', title: 'Alt Text', type: 'string' }] },
    { name: 'intro', title: 'Intro', type: 'text', rows: 3 },
    { name: 'seoDescription', title: 'SEO description (optional)', type: 'text', rows: 3, description: 'Search/share description, 140-160 characters. Leave empty to use a shortened version of the intro.', validation: (Rule: any) => Rule.max(165) },
    {
      name: 'chapters', title: 'Story Sections', type: 'array',
      of: [{ type: 'object', name: 'storySection', fields: [
        { name: 'heading', title: 'Heading', type: 'string' },
        { name: 'body', title: 'Body', type: 'text', rows: 6, description: 'Blank line between paragraphs. Links: [words](https://address)' },
        { name: 'image', title: 'Image', type: 'image', options: { hotspot: true }, fields: [{ name: 'alt', title: 'Alt Text', type: 'string' }] },
      ] }],
    },
    {
      name: 'ministries', title: 'What We Lead (Father\'s Heart Bible, Spirit Media Publishing)', type: 'array',
      of: [{ type: 'reference', to: [{ type: 'ministry' }] }],
    },
  ],
};
