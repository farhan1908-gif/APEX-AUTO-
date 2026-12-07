'use client';

import { useEffect, useRef } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

export default function HomeMotion({ children }) {
  const root = useRef(null);
  const progress = useRef(null);

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const media = gsap.matchMedia();

    media.add('(prefers-reduced-motion: no-preference)', context => {
      const select = gsap.utils.selector(root);
      const [hero] = select('.home-hero');
      const heroImage = hero.querySelector('img');

      gsap.fromTo(heroImage, { scale: 1.07 }, {
        scale: 1.16,
        yPercent: 14,
        ease: 'none',
        scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: 0.75 },
      });

      gsap.from(select('.home-hero-content > *'), {
        y: 22,
        opacity: 0.35,
        duration: 0.85,
        stagger: 0.1,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
      });

      const [offer] = select('#offers');
      gsap.fromTo(offer.querySelector('img'), { scale: 1.19, yPercent: -8 }, {
        yPercent: 8,
        ease: 'none',
        scrollTrigger: { trigger: offer, start: 'top bottom', end: 'bottom top', scrub: 0.7 },
      });

      select('main section:not(.home-hero) h2').forEach(heading => {
        gsap.from(heading, {
          y: 24,
          opacity: 0.35,
          duration: 0.8,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
          scrollTrigger: { trigger: heading, start: 'top 92%', once: true },
        });
      });

      ScrollTrigger.batch(select('#categories article, #featured article, #new-arrivals article'), {
        start: 'top 91%',
        once: true,
        onEnter: context.add(null, cards => gsap.from(cards, {
          y: 24,
          opacity: 0.45,
          stagger: 0.08,
          duration: 0.75,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
        })),
      });

      gsap.to(progress.current, {
        scaleX: 1,
        ease: 'none',
        scrollTrigger: { trigger: root.current, start: 'top top', end: 'bottom bottom', scrub: true },
      });

    }, root);

    return () => media.revert();
  }, []);

  return (
    <div ref={root}>
      <div ref={progress} data-home-scroll-progress aria-hidden="true"
        className="pointer-events-none fixed inset-x-0 top-0 z-50 h-0.5 origin-left scale-x-0 bg-metallic-light motion-reduce:hidden" />
      {children}
    </div>
  );
}
