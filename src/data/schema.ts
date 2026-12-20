// The shape of every JSON file in src/data. The texts are written in Spanish; en.json translates them.
import { z } from "astro/zod";

const text = z.string().trim().min(1);
const slug = z.string().regex(/^[a-z0-9-]+$/);
const color = z.string().regex(/^#[0-9a-f]{6}$/i);
const date = z.iso.date();
// An image in src/assets/img (screenshots) or, for certificates, in public/academy.
const file = z.string().regex(/^[a-z0-9/-]+\.(webp|png)$/);
const link = z.strictObject({ label: text, url: z.url() });

// The four areas of the portfolio. Their ids are also CSS grid areas, so the code knows them by name.
export const areaId = z.enum(["be", "sy", "un", "fe"]);

export const areas = z.array(
  z.strictObject({
    id: areaId,
    name: text,
    shortName: text,
    number: z.int().min(0),
    heroSlot: z.int().min(0).max(3),
    color,
    glowColor: color,
    description: text,
  }),
);

export const projects = z.array(
  z.strictObject({
    id: slug,
    area: areaId,
    // A drawing or screenshot shown inside the project's cell on the map (src/scripts/previews.js).
    preview: z.enum(["tab", "numa", "ld", "gan"]).optional(),
    stat: text,
    statLabel: text,
    title: text,
    badge: text.optional(),
    origin: text,
    source: z.enum(["university", "internship", "personal"]),
    year: z.int().min(2020),
    flyrankCase: slug.optional(),
    flyrankTask: slug.optional(),
    summary: text,
    oneLiner: text,
    role: text.optional(),
    stack: z.array(text).min(1),
    links: z.array(link).min(1),
    related: z.array(z.strictObject({ id: slug, note: text })).optional(),
    screenshots: z
      .array(
        z
          .strictObject({
            file,
            // Inventario has a light version of its screenshot that follows the site's theme, with its own alt text.
            lightFile: file.optional(),
            alt: text.optional(),
            lightAlt: text.optional(),
          })
          .refine((s) => !s.lightFile || !s.alt || s.lightAlt, {
            message: "a light version needs its own lightAlt when the screenshot has an alt",
          }),
      )
      .min(1),
  }),
);

const flyrankTask = z.strictObject({
  id: slug,
  week: z.int().min(1),
  title: text,
  summary: text,
  // What the assignment left, shown above its title in the "chain" and "stack" layouts.
  outcome: text.optional(),
  links: z.array(link),
  final: z.literal(true).optional(),
  caseId: slug.optional(),
});

export const flyrank = z.strictObject({
  tracks: z.array(
    z.strictObject({
      id: slug,
      name: text,
      color,
      darkColor: color,
      layout: z.enum(["chain", "stack", "leds"]),
      legend: text,
      certifiedOn: date,
      certificateUrl: z.url(),
      caption: text,
      // The assignments that end up in the track's final project, joined by a line in the "leds" layout.
      finalProject: z.strictObject({ title: text, taskIds: z.array(slug).min(1), caseId: slug }).optional(),
      tasks: z.array(flyrankTask).min(1),
    }),
  ),
  cases: z.array(
    z.strictObject({
      id: slug,
      track: slug,
      kicker: text,
      title: text,
      lede: text,
      facts: z.array(z.strictObject({ value: text, label: text })).min(1),
      highlights: z.array(text).min(1),
      links: z.array(link).min(1),
      image: z.strictObject({ file, alt: text }),
      caption: text.optional(),
      taskIds: z.array(slug).min(1),
    }),
  ),
});

export const subjects = z.strictObject({
  areas: z.array(z.strictObject({ id: slug, name: text, hours: z.int().positive(), color })),
  subjects: z.array(
    z.strictObject({
      number: z.int().positive(),
      name: text,
      year: z.int().min(1).max(5),
      area: slug,
      integrator: z.literal(true).optional(),
      // Subjects that must be taken (cursada) or passed (final aprobado) before this one.
      requires: z.strictObject({ taken: z.array(z.int()), passed: z.array(z.int()) }),
      projects: z.array(z.strictObject({ title: text, year: z.int().min(2020), url: z.url() })).optional(),
    }),
  ),
});

export const labs = z.array(
  z.strictObject({
    id: slug,
    name: text,
    // Where the room is on the floor plan, in the plan's 1506 x 817 units.
    bounds: z.strictObject({
      x: z.number().min(0),
      y: z.number().min(0),
      width: z.number().positive(),
      height: z.number().positive(),
    }),
    // PCs are numbered one after another along each row instead of by column.
    numberedInOrder: z.literal(true).optional(),
    // The room seen from above, one string per row: X is a PC, m the teacher's desk, = a wall.
    rows: z.array(z.string().regex(/^[Xm =]+$/)).min(1),
  }),
);

export const certificates = z.strictObject({
  issuers: z.array(
    z.strictObject({
      id: slug,
      name: text,
      color,
      image: file.optional(),
      certificates: z
        .array(
          z.strictObject({
            title: text,
            completedOn: date.optional(),
            detail: text.optional(),
            color,
            verifyUrl: z.url().optional(),
          }),
        )
        .optional(),
    }),
  ),
  // Anthropic Academy courses, in groups. Each one has its certificate as academy/<id>.pdf and .webp.
  academy: z.array(
    z.strictObject({
      name: text,
      courses: z.array(
        z.strictObject({
          id: slug,
          title: text,
          completedOn: date,
          featured: z.literal(true).optional(),
          verifyUrl: z.url(),
        }),
      ),
    }),
  ),
});
