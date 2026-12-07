import { readdir, readFile } from 'node:fs/promises';
import { extname, join } from 'node:path';
import products from '../storefront/products.json';
import Storefront from './storefront';

const imageExtension = /\.(avif|gif|jpe?g|png|webp)$/i;

async function loadProductPhotos() {
  const entries = await Promise.all(Object.keys(products).map(async id => {
    const folder = join(process.cwd(), 'public', 'images', 'products', id);
    const files = await readdir(folder, { withFileTypes: true }).catch(error => {
      if (error.code === 'ENOENT') return [];
      throw error;
    });

    const photos = files
      .filter(file => file.isFile() && imageExtension.test(file.name))
      .sort((first, second) => first.name.localeCompare(second.name, 'en', { numeric: true }))
      .map(file => ({
        src: '/images/products/' + id + '/' + encodeURIComponent(file.name),
        label: file.name.slice(0, -extname(file.name).length)
          .replace(/^\d+[-_ ]+/, '').replace(/[-_]+/g, ' ').trim() || 'Additional view',
      }));
    return [id, photos];
  }));
  return Object.fromEntries(entries);
}

export default async function Screen({ section }) {
  const file = section.replace('-', '_') + '.html';
  const [markup, productPhotos] = await Promise.all([
    readFile(join(process.cwd(), 'storefront', file), 'utf8'),
    section === 'product-details' ? loadProductPhotos() : undefined,
  ]);
  return <Storefront section={section} markup={markup} productPhotos={productPhotos} />;
}
