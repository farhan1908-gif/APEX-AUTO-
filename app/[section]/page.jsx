import { notFound } from 'next/navigation';
import Screen from '../screen';

const sections = {
  shop: 'Shop Accessories',
  'product-details': 'Product Details',
  cart: 'Shopping Cart',
  checkout: 'WhatsApp Checkout',
  wishlist: 'Wishlist',
  about: 'About',
  contact: 'Contact',
};

export const dynamicParams = false;

export function generateStaticParams() {
  return Object.keys(sections).map(section => ({ section }));
}

export async function generateMetadata({ params }) {
  const { section } = await params;
  return { title: sections[section] };
}

export default async function Page({ params }) {
  const { section } = await params;
  if (!Object.hasOwn(sections, section)) notFound();
  return <Screen section={section} />;
}
