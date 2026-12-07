'use client';

import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import ProductGallery from './product-gallery';
import products from '../storefront/products.json';

const storageKey = 'apex-auto-basket';
const emptyBasket = { cart: [], wishlist: [] };
const featuredProduct = 'forged-carbon-steering-trim';
const whatsapp = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || '918129080106';
const money = amount => '₹' + amount.toLocaleString('en-IN');
const buttonClass = 'rounded border border-light-outline-variant px-3 py-2 hover:bg-light-surface-container';

function readBasket() {
  try {
    const stored = JSON.parse(localStorage.getItem(storageKey));
    return {
      cart: stored.cart.filter(row => Object.hasOwn(products, row.id) && Number.isSafeInteger(row.quantity) && row.quantity > 0),
      wishlist: stored.wishlist.filter(id => Object.hasOwn(products, id)),
    };
  } catch {
    return emptyBasket;
  }
}

function totals(cart) {
  const subtotal = cart.reduce((sum, row) => sum + products[row.id].price * row.quantity, 0);
  const delivery = subtotal > 0 && subtotal < 4999 ? 250 : 0;
  return { subtotal, delivery, total: subtotal + delivery };
}

function BasketItems({ section, basket, changeQuantity, remove, move }) {
  const isWishlist = section === 'wishlist';
  const isCheckout = section === 'checkout';
  const rows = isWishlist ? basket.wishlist.map(id => ({ id })) : basket.cart;
  const { delivery, total } = totals(basket.cart);

  if (!rows.length) {
    return <p className="rounded border border-light-outline-variant p-gutter-lg">Your {isWishlist ? 'wishlist' : 'cart'} is empty. <a className="underline" href="/shop">Browse accessories</a></p>;
  }

  return <>
    {rows.map(row => {
      const product = products[row.id];
      return <article key={JSON.stringify([row.id, row.variant])} className="flex flex-wrap items-center justify-between gap-gutter-md rounded border border-light-outline-variant bg-light-surface-container-lowest p-gutter-md">
        <div className="flex items-center gap-gutter-md">
          {!isCheckout && <img src={product.image} alt="" className="h-16 w-16 rounded object-cover" />}
          <div>
            <a className="font-title text-title-md hover:underline" href={'/product-details?item=' + row.id}>{product.name}</a>
            {row.variant && <p className="text-body-sm">{row.variant}</p>}
            {isCheckout && <p className="text-body-sm">Qty: {row.quantity}</p>}
            <p className="font-mono text-body-sm">{money(product.price * (row.quantity ?? 1))}</p>
          </div>
        </div>
        {isWishlist && <div className="flex gap-2">
          <button className={buttonClass} type="button" onClick={() => move(row.id)}>Move to Cart</button>
          <button className={buttonClass} type="button" onClick={() => remove(row)}>Remove</button>
        </div>}
        {section === 'cart' && <div className="flex items-center gap-2">
          <button className={buttonClass} type="button" aria-label={'Decrease quantity of ' + product.name} disabled={row.quantity === 1} onClick={() => changeQuantity(row, -1)}>−</button>
          <span aria-label="Quantity">{row.quantity}</span>
          <button className={buttonClass} type="button" aria-label={'Increase quantity of ' + product.name} onClick={() => changeQuantity(row, 1)}>+</button>
          <button className={buttonClass} type="button" onClick={() => remove(row)}>Remove</button>
        </div>}
      </article>;
    })}
    {isCheckout && <div className="grid gap-2 border-t border-light-outline-variant pt-gutter-md">
      <p className="flex justify-between"><span>Delivery Charges</span><span>{delivery ? money(delivery) : 'FREE'}</span></p>
      <p className="flex justify-between font-title text-title-lg"><span>Total Payable</span><span>{money(total)}</span></p>
    </div>}
  </>;
}

function filterProducts(root) {
  const query = root.querySelector('#live-search').value.trim().toLowerCase();
  const brand = root.querySelector('#car-brand-filter').value;
  const price = root.querySelector('#price-filter').value;
  const category = root.querySelector('#category-filter').value;
  const sort = root.querySelector('#sort-select').value;
  const cards = [...root.querySelectorAll('.product-card')];
  const visibleCards = cards.filter(card => {
    const product = products[card.dataset.product];
    const matchesPrice = ({
      'under-3000': product.price < 3000,
      '3000-7000': product.price >= 3000 && product.price <= 7000,
      'above-7000': product.price > 7000,
    })[price] ?? true;
    return card.textContent.toLowerCase().includes(query)
      && (category === 'all' || product.category === category)
      && (brand === 'all' || product.brand === brand || product.brand === 'universal')
      && matchesPrice;
  });
  cards.forEach(card => {
    card.hidden = !visibleCards.includes(card);
    const sortKey = products[card.dataset.product].price;
    const position = Object.keys(products).indexOf(card.dataset.product);
    card.style.order = ({
      'price-asc': sortKey,
      'price-desc': -sortKey,
      newest: -position,
    })[sort] ?? position;
  });
  root.querySelector('#results-count').textContent = 'Showing ' + visibleCards.length + ' of ' + cards.length + ' Products';
}

function Detail({ id, add, saved, toggle, gallery }) {
  const product = products[id];
  return <main className="mx-auto max-w-7xl px-gutter-md py-gutter-xl lg:px-gutter-lg">
    <a className="underline" href="/shop">Back to Shop</a>
    <div className="mt-gutter-xl grid items-start gap-gutter-xl md:grid-cols-12">
      <div className="min-w-0 md:col-span-7">{gallery}</div>
      <div className="flex min-w-0 flex-col items-start gap-gutter-md md:col-span-5">
        <p className="font-mono text-label-sm uppercase">{product.category}</p>
        <h1 className="font-headline text-headline-lg">{product.name}</h1>
        <p className="font-mono text-headline-md">{money(product.price)}</p>
        <button type="button" className="rounded bg-light-primary px-5 py-3 text-light-on-primary" onClick={() => add(id)}>Add to Cart</button>
        <button type="button" className={buttonClass} aria-pressed={saved} onClick={() => toggle(id)}>{saved ? 'Remove from Wishlist' : 'Save to Wishlist'}</button>
        <a className="underline" href="/contact">Ask about vehicle compatibility</a>
      </div>
    </div>
  </main>;
}

export default function Storefront({ section, markup, productPhotos }) {
  const root = useRef(null);
  const [basket, setBasket] = useState(null);
  const [item, setItem] = useState(featuredProduct);
  const [basketTarget, setBasketTarget] = useState(null);
  const [galleryTarget, setGalleryTarget] = useState(null);
  const [detailTarget, setDetailTarget] = useState(null);
  const [notice, setNotice] = useState('');

  useEffect(() => {
    const screen = root.current;
    const query = new URLSearchParams(location.search);
    const requested = query.get('item');
    if (section === 'product-details' && Object.hasOwn(products, requested)) setItem(requested);
    setBasket(readBasket());
    setBasketTarget(screen.querySelector('#basket-items'));
    setGalleryTarget(screen.querySelector('#product-gallery'));
    setDetailTarget(screen.querySelector('#catalog-detail-slot'));
    if (section === 'shop') {
      screen.querySelector('#live-search').value = query.get('q') ?? '';
      const category = screen.querySelector('#category-filter');
      if ([...category.options].some(option => option.value === query.get('category'))) {
        category.value = query.get('category');
      }
      filterProducts(screen);
    }
    const syncBasket = event => {
      if (event.key === storageKey || event.key === null || event.type === 'pageshow') setBasket(readBasket());
    };
    window.addEventListener('storage', syncBasket);
    window.addEventListener('pageshow', syncBasket);
    return () => {
      window.removeEventListener('storage', syncBasket);
      window.removeEventListener('pageshow', syncBasket);
    };
  }, [section]);

  useEffect(() => {
    if (!basket) return;
    const screen = root.current;
    const { subtotal, delivery, total } = totals(basket.cart);
    const counts = {
      cart: basket.cart.reduce((sum, row) => sum + row.quantity, 0),
      wishlist: basket.wishlist.length,
    };
    screen.querySelectorAll('[data-basket-count]').forEach(badge => {
      const count = counts[badge.dataset.basketCount];
      badge.textContent = count ? String(count) : '';
      badge.hidden = count === 0;
      const link = badge.closest('a');
      const label = badge.dataset.basketCount === 'cart' ? 'Shopping cart' : 'Wishlist';
      link.setAttribute('aria-label', count ? label + ' (' + count + ')' : label);
    });
    const labels = {
      '#subtotal-val': money(subtotal),
      '#delivery-val': delivery ? money(delivery) : 'FREE',
      '#total-val': money(total),
    };
    for (const [selector, value] of Object.entries(labels)) {
      screen.querySelectorAll(selector).forEach(node => { node.textContent = value; });
    }
    screen.querySelectorAll('[data-click="toggleWishlist"]').forEach(button => {
      const saved = basket.wishlist.includes(button.closest('[data-product]').dataset.product);
      button.setAttribute('aria-pressed', String(saved));
      button.querySelector('.material-symbols-outlined').style.fontVariationSettings = saved ? "'FILL' 1" : "'FILL' 0";
    });
    const checkout = screen.querySelector('#checkout-form button[type="submit"]');
    if (checkout) checkout.disabled = !basket.cart.length;
    if (section === 'cart') {
      const summary = screen.querySelector('#cart-summary');
      if (summary) summary.hidden = !basket.cart.length;
    }
  }, [basket, section]);

  useEffect(() => {
    if (!notice) return;
    const timer = setTimeout(() => setNotice(''), 2400);
    return () => clearTimeout(timer);
  }, [notice]);

  function updateBasket(update) {
    const next = update(readBasket());
    localStorage.setItem(storageKey, JSON.stringify(next));
    setBasket(next);
  }

  function add(id, variant = '', move = false) {
    updateBasket(current => {
      const existing = current.cart.find(row => row.id === id && row.variant === variant);
      const cart = existing
        ? current.cart.map(row => row === existing ? { ...row, quantity: row.quantity + 1 } : row)
        : [...current.cart, { id, variant, quantity: 1 }];
      return { cart, wishlist: move ? current.wishlist.filter(saved => saved !== id) : current.wishlist };
    });
    setNotice('Added ' + products[id].name + ' to cart');
  }

  function toggle(id) {
    updateBasket(current => ({
      ...current,
      wishlist: current.wishlist.includes(id) ? current.wishlist.filter(saved => saved !== id) : [...current.wishlist, id],
    }));
  }

  function setMobileMenu(open) {
    const navigation = root.current.querySelector('.store-primary-nav');
    const toggle = root.current.querySelector('.store-menu-toggle');
    if (!navigation || !toggle) return;
    navigation.toggleAttribute('data-open', open);
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
    toggle.querySelector('.material-symbols-outlined').textContent = open ? 'close' : 'menu';
    if (open) navigation.querySelector('a')?.focus();
  }

  function onClick(event) {
    if (event.target.closest('.store-primary-nav a')) setMobileMenu(false);
    const button = event.target.closest('[data-click]');
    if (!button) return;
    const screen = root.current;
    const action = button.dataset.click;
    const id = button.closest('[data-product]')?.dataset.product;
    switch (action) {
      case 'toggleMobileMenu':
        setMobileMenu(button.getAttribute('aria-expanded') !== 'true');
        break;
      case 'addToCart':
      case 'addCart':
        if (id) add(id);
        break;
      case 'addProduct':
        add(item, screen.querySelector('#selected-variant')?.textContent);
        break;
      case 'toggleWishlist':
        if (id) toggle(id);
        break;
      case 'toggleSearchBar':
        setMobileMenu(false);
        screen.querySelector('#quick-search-bar').classList.toggle('hidden');
        screen.querySelector('#quick-search').focus();
        break;
      case 'resetFilters':
        screen.querySelector('#live-search').value = '';
        screen.querySelector('#car-brand-filter').value = 'all';
        screen.querySelector('#price-filter').value = 'all';
        screen.querySelector('#sort-select').value = 'featured';
        screen.querySelector('#category-filter').value = 'all';
        filterProducts(screen);
        break;
      case 'selectVariant':
        screen.querySelector('#selected-variant').textContent = button.textContent.trim();
        screen.querySelectorAll('.variant-btn').forEach(option => {
          option.classList.toggle('border-2', option === button);
          option.classList.toggle('border-light-primary', option === button);
          option.setAttribute('aria-pressed', String(option === button));
        });
        break;
    }
  }

  function onSubmit(event) {
    const form = event.target;
    const action = form.dataset.submit;
    if (!action) return;
    event.preventDefault();
    const fields = [...form.querySelectorAll('input, textarea')].map(field => field.value.trim());
    let message;
    if (action === 'submitWhatsAppOrder') {
      const cart = readBasket().cart;
      if (!cart.length) return;
      const [name, phone, car, address] = fields;
      const items = cart.map(row => products[row.id].name + (row.variant ? ' (' + row.variant + ')' : '') + ' ×' + row.quantity);
      message = ['New APEX AUTO Order Request (Pending)', 'Customer: ' + name + ' (' + phone + ')', 'Vehicle: ' + car, 'Address: ' + address, ...items, 'Total: ' + money(totals(cart).total)].join('\n');
      root.current.querySelector('#wa-preview').textContent = message;
      root.current.querySelector('#order-status-box').classList.remove('hidden');
    } else {
      const [name, contact, inquiry] = fields;
      message = ['APEX AUTO Fitment Inquiry', 'Name: ' + name, 'Contact: ' + contact, inquiry].join('\n');
      root.current.querySelector('#contact-sent').classList.remove('hidden');
    }
    window.open('https://wa.me/' + whatsapp + '?text=' + encodeURIComponent(message), '_blank', 'noopener,noreferrer');
  }

  const isProduct = section === 'product-details';
  const alternateDetail = isProduct && item !== featuredProduct;
  const product = products[item];
  const uploadedPhotos = productPhotos?.[item] ?? [];
  const photos = uploadedPhotos.length ? uploadedPhotos : product.gallery ?? [{ src: product.image, label: 'Product view' }];

  const gallery = isProduct && <ProductGallery key={item} product={product} photos={photos} />;
  const detail = alternateDetail && <Detail id={item} add={add} saved={basket?.wishlist.includes(item) ?? false}
    toggle={toggle} gallery={gallery} />;
  return <>
    <div ref={root} onClick={onClick} onSubmit={onSubmit}
      onInput={event => { if (event.target.dataset.input === 'filterProducts') filterProducts(root.current); }}
      onKeyDown={event => {
        if (event.key === 'Escape' && root.current.querySelector('.store-primary-nav[data-open]')) {
          setMobileMenu(false);
          root.current.querySelector('.store-menu-toggle').focus();
        }
        if (event.target.id === 'quick-search' && event.key === 'Enter') location.assign('/shop?q=' + encodeURIComponent(event.target.value));
      }}>
      <div className={alternateDetail ? 'alternate-detail' : undefined} dangerouslySetInnerHTML={{ __html: markup }} />
    </div>
    {detail && detailTarget && createPortal(detail, detailTarget)}
    {gallery && !alternateDetail && galleryTarget && createPortal(gallery, galleryTarget)}
    {basket && basketTarget && createPortal(<BasketItems section={section} basket={basket}
      changeQuantity={(row, delta) => updateBasket(current => ({ ...current, cart: current.cart.map(line => line.id === row.id && line.variant === row.variant ? { ...line, quantity: Math.max(1, line.quantity + delta) } : line) }))}
      remove={row => updateBasket(current => section === 'wishlist'
        ? { ...current, wishlist: current.wishlist.filter(id => id !== row.id) }
        : { ...current, cart: current.cart.filter(line => line.id !== row.id || line.variant !== row.variant) })}
      move={id => add(id, '', true)} />, basketTarget)}
    {notice && <p role="status" className="fixed bottom-5 right-5 z-50 max-w-xs rounded bg-light-primary px-4 py-3 text-light-on-primary shadow-lg">{notice}</p>}
  </>;
}
