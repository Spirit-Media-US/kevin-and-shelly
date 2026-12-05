// Pillar page (topic hub) at /<slug>/ — rendered by src/pages/[pillar].astro. First one: /sonship/ (Kevin 2026-12-05).
// Body is portable text: paragraphs, H2/H3, bullet lists, a "Scripture quote" style, bold/italic and links
// (root-relative for this site, absolute for others). FAQ items feed the page's FAQ section AND its FAQPage JSON-LD.
const RESERVED = ['blog', 'books', 'faq', 'podcast', 'story', 'studio', 'static', '404'];

export default {
  name: 'pillarPage',
  title: 'Pillar Page',
  type: 'document',
  fields: [
    { name: 'title', title: 'Title (H1)', type: 'string', validation: (Rule: any) => Rule.required() },
    {
      name: 'slug', title: 'Slug', type: 'slug', options: { source: 'title', maxLength: 64 },
      description: 'The page address: kevinandshelly.com/<slug>/',
      validation: (Rule: any) => Rule.required().custom((s: any) => (s?.current && RESERVED.includes(s.current) ? 'That address is already used by another page.' : true)),
    },
    { name: 'seoTitle', title: 'SEO title', type: 'string', description: 'Browser tab / search title, 50-60 characters.', validation: (Rule: any) => Rule.max(65) },
    { name: 'seoDescription', title: 'SEO description', type: 'text', rows: 3, description: 'Search/share description, 140-160 characters.', validation: (Rule: any) => Rule.max(165) },
    { name: 'intro', title: 'Intro', type: 'text', rows: 4, description: 'Opening paragraph under the title.' },
    {
      name: 'body', title: 'Body', type: 'array',
      of: [{
        type: 'block',
        styles: [
          { title: 'Normal', value: 'normal' },
          { title: 'Heading 2', value: 'h2' },
          { title: 'Heading 3', value: 'h3' },
          { title: 'Scripture quote', value: 'verse' },
        ],
        lists: [{ title: 'Bullet', value: 'bullet' }],
        marks: {
          decorators: [{ title: 'Bold', value: 'strong' }, { title: 'Italic', value: 'em' }],
          annotations: [{ name: 'link', type: 'object', title: 'Link', fields: [
            { name: 'href', type: 'url', title: 'Address', validation: (Rule: any) => Rule.uri({ allowRelative: true, scheme: ['http', 'https'] }) },
          ] }],
        },
      }],
    },
    { name: 'faqHeading', title: 'FAQ heading', type: 'string' },
    {
      name: 'faq', title: 'FAQ', type: 'array',
      of: [{
        type: 'object', name: 'pillarFaqItem',
        fields: [
          { name: 'question', title: 'Question', type: 'string', validation: (Rule: any) => Rule.required() },
          { name: 'answer', title: 'Answer', type: 'text', rows: 4, validation: (Rule: any) => Rule.required() },
        ],
        preview: { select: { title: 'question' } },
      }],
    },
  ],
  preview: { select: { title: 'title', subtitle: 'slug.current' } },
};
