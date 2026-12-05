// FAQ page (/faq/) — one document (id "faqPage"). Each item renders as an open-able question with its full answer
// in the HTML (crawlers + FAQPage JSON-LD read the same text). Kevin 2026-12-05.
export default {
  name: 'faqPage',
  title: 'FAQ Page',
  type: 'document',
  fields: [
    { name: 'title', title: 'Heading', type: 'string', initialValue: 'Frequently Asked Questions' },
    { name: 'intro', title: 'Intro', type: 'text', rows: 3 },
    { name: 'seoTitle', title: 'SEO title (optional)', type: 'string', description: 'Browser tab / search title. Leave empty for the default.' },
    { name: 'seoDescription', title: 'SEO description (optional)', type: 'text', rows: 3, description: 'Search/share description, 140-160 characters.', validation: (Rule: any) => Rule.max(165) },
    {
      name: 'items', title: 'Questions', type: 'array',
      of: [{
        type: 'object', name: 'faqItem',
        fields: [
          { name: 'question', title: 'Question', type: 'string', validation: (Rule: any) => Rule.required() },
          {
            name: 'answer', title: 'Answer', type: 'array', validation: (Rule: any) => Rule.required(),
            of: [{
              type: 'block', styles: [{ title: 'Normal', value: 'normal' }], lists: [],
              marks: {
                decorators: [{ title: 'Bold', value: 'strong' }, { title: 'Italic', value: 'em' }],
                annotations: [{ name: 'link', type: 'object', title: 'Link', fields: [
                  { name: 'href', type: 'url', title: 'Address', validation: (Rule: any) => Rule.uri({ allowRelative: true, scheme: ['http', 'https', 'tel'] }) },
                ] }],
              },
            }],
          },
          {
            name: 'link', title: 'Read-more link (optional)', type: 'object',
            fields: [
              { name: 'label', title: 'Label', type: 'string' },
              { name: 'href', title: 'Address', type: 'url', validation: (Rule: any) => Rule.uri({ allowRelative: true }) },
            ],
          },
          { name: 'showEmailButtons', title: 'Show Email Kevin / Email Shelly buttons', type: 'boolean', initialValue: false },
        ],
        preview: { select: { title: 'question' } },
      }],
    },
  ],
};
