// The screenshots in src/assets/img, resized and re-encoded when the site is built. Each page gets the
// URLs of the sizes it needs, with srcset, so a phone downloads a small copy and a wide screen a big one.
import { getImage } from "astro:assets";
import type { ImageMetadata } from "astro";

const files = import.meta.glob<{ default: ImageMetadata }>("../assets/img/**/*.webp", { eager: true });
const metadataOf = (file: string) => files[`../assets/img/${file}`]?.default;

/** Whether src/assets/img has this file, as data files name it ("g/numa-1.webp"). */
export const hasImage = (file: string) => !!metadataOf(file);

/** The image at `widths` (the ones not wider than the file), with its size for width and height. */
export async function responsiveImage(file: string, widths: number[]) {
  const source = metadataOf(file);
  if (!source) throw new Error(`src/assets/img/${file} does not exist`);
  const fitting = [...new Set([...widths.filter((w) => w < source.width), source.width])];
  const image = await getImage({ src: source, widths: fitting, format: "webp" });
  return { src: image.src, srcset: image.srcSet.attribute, width: source.width, height: source.height };
}

/** One copy of the image, `width` pixels wide, for a thumbnail. */
export async function thumbnail(file: string, width: number) {
  const source = metadataOf(file);
  if (!source) throw new Error(`src/assets/img/${file} does not exist`);
  const image = await getImage({ src: source, width: Math.min(width, source.width), format: "webp" });
  return image.src;
}
