export default {
  name: 'blogPost',
  title: 'Blog Posts',
  type: 'document',
  fields: [
    {
      name: 'title',
      title: 'Title',
      type: 'string',
      validation: (Rule: any) => Rule.required(),
    },
    {
      name: 'slug',
      title: 'Slug',
      type: 'slug',
      options: {
        source: 'title',
        maxLength: 96,
      },
      validation: (Rule: any) => Rule.required(),
    },
    {
      name: 'excerpt',
      title: 'Excerpt',
      type: 'string',
      validation: (Rule: any) => Rule.max(200),
      description: 'Brief summary for preview (max 200 characters)',
    },
    {
      name: 'heroImage',
      title: 'Hero Image',
      type: 'image',
      options: { hotspot: true },
      fields: [
        {
          name: 'alt',
          title: 'Alt Text',
          type: 'string',
        },
      ],
    },
    {
      name: 'author',
      title: 'Author',
      type: 'string',
      // CHANGE THIS: Set to the site owner's name
      initialValue: 'Kevin and Shelly White',
    },
    {
      name: 'publishDate',
      title: 'Publish Date',
      type: 'date',
      validation: (Rule: any) => Rule.required(),
    },
    {
      name: 'tags',
      title: 'Tags',
      type: 'array',
      of: [{ type: 'string' }],
      options: {
        // CHANGE THIS: Replace with site-specific categories
        list: [
          { title: 'Category 1', value: 'Category 1' },
          { title: 'Category 2', value: 'Category 2' },
          { title: 'Category 3', value: 'Category 3' },
        ],
      },
    },
    {
      name: 'body',
      title: 'Body',
      type: 'array',
      of: [
        {
          type: 'block',
          styles: [
            { title: 'Normal', value: 'normal' },
            { title: 'Heading 2', value: 'h2' },
            { title: 'Heading 3', value: 'h3' },
          ],
          marks: {
            decorators: [
              { title: 'Bold', value: 'strong' },
              { title: 'Italic', value: 'em' },
              // Divine Voice™ Color (Kevin 2026-12-05): same screen inks as the FATHER / SON / SPIRIT chips
              // (src/components/VoiceChips.astro, --color-voice-* in global.css).
              { title: 'Father blue', value: 'dvcFather' },
              { title: 'Son red', value: 'dvcSon' },
              { title: 'Spirit purple', value: 'dvcSpirit' },
            ],
            annotations: [
              {
                name: 'link',
                title: 'Link',
                type: 'object',
                fields: [
                  {
                    name: 'href',
                    title: 'URL',
                    type: 'url',
                  },
                ],
              },
            ],
          },
        },
        {
          // FATHER · SON · SPIRIT chips, exactly as on /books/ (rendered by src/components/VoiceChips.astro).
          name: 'dvcChips',
          title: 'Father · Son · Spirit chips',
          type: 'object',
          fields: [
            {
              name: 'label',
              title: 'Label (Studio only)',
              type: 'string',
              initialValue: 'FATHER · SON · SPIRIT',
              readOnly: true,
            },
          ],
          preview: { prepare: () => ({ title: 'FATHER · SON · SPIRIT chips' }) },
        },
      ],
    },
    {
      name: 'seoTitle',
      title: 'SEO Title',
      type: 'string',
      description: 'For search engine results (optimal length: 50-60 characters)',
    },
    {
      name: 'seoDescription',
      title: 'SEO Description',
      type: 'string',
      description: 'For search engine results (optimal length: 150-160 characters)',
    },
    {
      name: 'keywords',
      title: 'SEO Keywords',
      type: 'string',
      description: 'Comma-separated, lead terms first (measured volumes only). Rendered as meta keywords + BlogPosting keywords.',
    },
  ],
  preview: {
    select: { title: 'title', subtitle: 'author', date: 'publishDate' },
    prepare(selection: any) {
      return {
        title: selection.title,
        subtitle: `By ${selection.subtitle || 'Unknown'} · ${selection.date || 'TBD'}`,
      };
    },
  },
};
