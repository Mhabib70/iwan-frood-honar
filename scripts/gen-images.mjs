import ZAI from 'z-ai-web-dev-sdk';
import fs from 'fs';
import path from 'path';

const OUT = '/home/z/my-project/public/images';
fs.mkdirSync(OUT, { recursive: true });

const STYLE =
  'editorial fine-art photography, soft diffused natural light, minimalist composition, muted teal and warm gold accent tones on a cream and off-white palette, calm elegant trustworthy atmosphere, high quality, detailed, no text, no letters, no writing, no watermark, no logo';

const IMAGES = [
  {
    file: 'hero.jpg',
    size: '1344x768',
    prompt:
      'grand serene interior of traditional Persian architecture, tall pointed ivan arches in a row, carved plaster and subtle turquoise tile accents, soft morning light casting gentle arch shadows on a warm plaster wall, polished stone floor with light reflections, ' + STYLE,
  },
  {
    file: 'hero-arch.jpg',
    size: '864x1152',
    prompt:
      'vertical view of a majestic pointed ivan arch doorway of Persian architecture, carved plaster walls with subtle turquoise tile borders, soft warm light glowing through the arch, calm serene composition centered on the arch, ' + STYLE,
  },
  {
    file: 'about.jpg',
    size: '1152x864',
    prompt:
      'sunlit artist atelier, wooden easel with blank canvas, jars of mineral pigments and brushes on a walnut table, soft shadow of a pointed arch window falling on the plaster wall, ' + STYLE,
  },
  {
    file: 'course-calligraphy.jpg',
    size: '1024x1024',
    prompt:
      'traditional calligraphy workspace still life, carved reed pens, brass inkwell, paperweight and sheets of blank cream cotton paper on a dark wooden desk, ' + STYLE,
  },
  {
    file: 'course-music.jpg',
    size: '1024x1024',
    prompt:
      'persian setar long-necked lute resting gracefully on a wooden bench beside a daf frame drum, warm soft studio light, ' + STYLE,
  },
  {
    file: 'course-painting.jpg',
    size: '1024x1024',
    prompt:
      'painter still life, wooden palette with mineral pigments in teal and gold hues, fine detail brushes and a small framed floral ornamental painting with pure botanical pattern and no lettering, ' + STYLE,
  },
  {
    file: 'course-pottery.jpg',
    size: '1024x1024',
    prompt:
      'hands gently shaping a wet clay bowl on a slowly turning pottery wheel, terracotta clay, soft window light, ' + STYLE,
  },
  {
    file: 'gallery-arches.jpg',
    size: '1024x1024',
    prompt:
      'symmetrical corridor of repeating pointed arches with turquoise glazed tiles and cream plaster, one-point perspective, soft light at the end of the passage, ' + STYLE,
  },
  {
    file: 'gallery-weaving.jpg',
    size: '1024x1024',
    prompt:
      'weaver hands working colorful wool threads on a traditional wooden carpet loom, close-up, teal and gold yarns, ' + STYLE,
  },
  {
    file: 'gallery-exhibition.jpg',
    size: '1024x1024',
    prompt:
      'bright minimal art gallery hall with framed abstract paintings without any lettering, light wooden floor, white walls, soft ceiling light, ' + STYLE,
  },
  {
    file: 'gallery-stage.jpg',
    size: '1024x1024',
    prompt:
      'empty intimate concert stage with warm spotlights, wooden chairs and music stands arranged for a small chamber ensemble, dark teal background, ' + STYLE,
  },
  {
    file: 'gallery-ceramics.jpg',
    size: '1024x1024',
    prompt:
      'handmade ceramic bowls and vases with turquoise, cream and gold glazes arranged on light wooden shelves, soft daylight, ' + STYLE,
  },
  {
    file: 'gallery-bookbinding.jpg',
    size: '1024x1024',
    prompt:
      'bookbinding and gilding workbench, sheets of gold leaf, bone folder, brush and leather cover, close-up still life, ' + STYLE,
  },
  {
    file: 'news-exhibition.jpg',
    size: '1152x864',
    prompt:
      'quiet art exhibition opening, soft silhouettes of a few visitors watching framed paintings on a white wall, spacious room, ' + STYLE,
  },
  {
    file: 'news-concert.jpg',
    size: '1152x864',
    prompt:
      'close-up of musician hands playing the strings of a traditional tar lute, warm stage light, shallow depth of field, ' + STYLE,
  },
  {
    file: 'news-workshop.jpg',
    size: '1152x864',
    prompt:
      'overhead view of a group art workshop table with watercolor palettes, brushes, jars of water and sheets of paper, hands of participants painting, ' + STYLE,
  },
];

async function sleep(ms) {
  return new Promise((r) => setTimeout(r, ms));
}

async function genOne(zai, item, attempt = 1) {
  const out = path.join(OUT, item.file);
  if (fs.existsSync(out) && fs.statSync(out).size > 5000) {
    console.log(`SKIP ${item.file} (exists)`);
    return true;
  }
  try {
    const res = await zai.images.generations.create({ prompt: item.prompt, size: item.size });
    const b64 = res?.data?.[0]?.base64;
    if (!b64) throw new Error('empty response');
    const buf = Buffer.from(b64, 'base64');
    if (buf.length < 5000) throw new Error('suspiciously small file');
    fs.writeFileSync(out, buf);
    console.log(`OK  ${item.file}  ${(buf.length / 1024).toFixed(0)}KB`);
    await sleep(2000);
    return true;
  } catch (e) {
    const rateLimited = /429|Too many/i.test(e.message);
    console.error(`ERR ${item.file} attempt ${attempt}: ${e.message}`);
    if (attempt < 6) {
      await sleep(rateLimited ? 20000 + 10000 * attempt : 3000 * attempt);
      return genOne(zai, item, attempt + 1);
    }
    return false;
  }
}

async function main() {
  const zai = await ZAI.create();
  let ok = 0;
  for (const item of IMAGES) {
    const done = await genOne(zai, item);
    if (done) ok += 1;
  }
  const files = fs.readdirSync(OUT).filter((f) => f.endsWith('.jpg'));
  console.log(`DONE ${files.length}/${IMAGES.length} images (ok=${ok})`);
}

main().catch((e) => {
  console.error('FATAL', e);
  process.exit(1);
});
