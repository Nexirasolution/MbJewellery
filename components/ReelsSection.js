'use client';

import { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { Play, Instagram } from 'lucide-react';

// Luxury Jewellery palette
// Burgundy #650018 · Gold #D4AF37 · Ivory #F8F3E9 · Chocolate #2B1717 · Champagne #E8D8B5
const BURGUNDY = '#650018';
const GOLD = '#D4AF37';
const INK = '#2B1717';
const INK_FAINT = 'rgba(43, 23, 23, 0.6)';
const HAIRLINE = '#E8D8B5';
const WASH = '#EFE6D2';
const PAPER = '#F8F3E9';
const FONT_SANS = "'Helvetica Neue', Helvetica, Arial, sans-serif";
const FONT_SERIF = "Georgia, 'Times New Roman', serif";

// Only direct video files can go in a <video> tag (not Instagram embed URLs)
const isDirectVideoUrl = (url) => /\.(mp4|webm|mov)(\?.*)?$/i.test(url || '');

// One style block for the whole section (not per tile).
const CSS = `
  .rs-scroll { scrollbar-width: none; -ms-overflow-style: none; }
  .rs-scroll::-webkit-scrollbar { display: none; }

  /* Reveal as the section scrolls into view; falls back to a one-time fade-up */
  .rs-reveal { animation: rs-rise .9s cubic-bezier(.2,.7,.2,1) both; }
  @supports (animation-timeline: view()) {
    .rs-reveal { animation: rs-rise linear both; animation-timeline: view(); animation-range: entry 0% entry 60%; }
  }

  /* Heading ornament */
  .rs-rule { height: 1px; width: 52px; background: linear-gradient(90deg, transparent, ${GOLD}); }
  .rs-rule.r { background: linear-gradient(270deg, transparent, ${GOLD}); }
  .rs-gem { width: 8px; height: 8px; background: ${GOLD}; transform: rotate(45deg); animation: rs-gem 3s ease-in-out infinite; }
  .rs-title {
    background: linear-gradient(110deg, ${BURGUNDY} 0%, ${BURGUNDY} 40%, ${GOLD} 50%, ${BURGUNDY} 60%, ${BURGUNDY} 100%);
    background-size: 250% 100%; -webkit-background-clip: text; background-clip: text; color: transparent;
    animation: rs-shine 6s ease-in-out infinite;
  }

  .rs-follow { position: relative; transition: color .3s ease; }
  .rs-follow span { position: relative; }
  .rs-follow span::after { content: ''; position: absolute; left: 0; right: 0; bottom: -3px; height: 1px; background: ${GOLD};
    transform-origin: left; transition: transform .45s cubic-bezier(.2,.7,.2,1); }
  .rs-follow:hover { color: ${BURGUNDY}; }
  .rs-follow:hover span::after { transform: scaleX(.35); }

  /* Tiles: arched "jewellery window" with a gold frame */
  .rs-tile { transition: transform .5s cubic-bezier(.2,.7,.2,1); }
  .rs-tile:hover { transform: translateY(-8px); }
  .rs-arch { position: relative; overflow: hidden; background: ${WASH}; border: 1px solid ${GOLD};
    border-radius: 999px 999px 2px 2px; box-shadow: 0 0 0 4px ${PAPER}, 0 0 0 5px rgba(212,175,55,.5), 0 18px 30px -22px rgba(101,0,24,.5);
    transition: box-shadow .5s ease; }
  .rs-tile:hover .rs-arch { box-shadow: 0 0 0 4px ${PAPER}, 0 0 0 5px ${GOLD}, 0 28px 40px -22px rgba(101,0,24,.7); }

  /* Glint sweeping up through the arch on hover */
  .rs-glint { position: absolute; inset: 0; pointer-events: none; overflow: hidden; }
  .rs-glint::after { content: ''; position: absolute; top: -20%; bottom: -20%; width: 40%; left: -60%;
    background: linear-gradient(105deg, transparent, rgba(255,246,214,.5), transparent); transform: skewX(-18deg); }
  .rs-tile:hover .rs-glint::after { animation: rs-sweep 1.1s ease-out; }

  /* Play button with soft pulsing ring */
  .rs-play { position: relative; width: 44px; height: 44px; border-radius: 50%; display: flex; align-items: center; justify-content: center;
    background: rgba(248,243,233,.94); color: ${BURGUNDY}; border: 1px solid ${GOLD};
    transition: transform .4s cubic-bezier(.2,.7,.2,1), background .3s ease, color .3s ease; }
  .rs-play::after { content: ''; position: absolute; inset: -1px; border-radius: 50%; animation: rs-ring 2.4s ease-out infinite; }
  .rs-tile:hover .rs-play { transform: scale(1.15); background: ${BURGUNDY}; color: ${GOLD}; }

  /* Caption + CTA */
  .rs-name { transition: color .3s ease; }
  .rs-tile:hover .rs-name { color: ${BURGUNDY}; }
  .rs-shop { position: relative; display: inline-block; margin-top: 8px; font-size: 11px; font-weight: 700; letter-spacing: 1.8px; text-transform: uppercase;
    color: ${BURGUNDY}; transition: letter-spacing .4s ease, color .3s ease; }
  .rs-shop::after { content: ''; position: absolute; left: 0; right: 0; bottom: -3px; height: 1px; background: ${GOLD};
    transform-origin: left; transition: transform .45s cubic-bezier(.2,.7,.2,1); }
  .rs-shop:hover { letter-spacing: 2.6px; }
  .rs-shop:hover::after { transform: scaleX(1.0); }

  @keyframes rs-rise { from { opacity: 0; transform: translateY(30px); } to { opacity: 1; transform: none; } }
  @keyframes rs-gem { 0%, 100% { transform: rotate(45deg) scale(1); box-shadow: 0 0 0 0 rgba(212,175,55,.6); } 50% { transform: rotate(45deg) scale(1.3); box-shadow: 0 0 12px 3px rgba(212,175,55,.5); } }
  @keyframes rs-shine { 0%, 45% { background-position: 120% 0; } 100% { background-position: -120% 0; } }
  @keyframes rs-sweep { from { left: -60%; } to { left: 140%; } }
  @keyframes rs-ring { 0% { box-shadow: 0 0 0 0 rgba(212,175,55,.7); } 70%, 100% { box-shadow: 0 0 0 11px rgba(212,175,55,0); } }

  @media (prefers-reduced-motion: reduce) {
    .rs-reveal, .rs-gem, .rs-title, .rs-play::after, .rs-tile:hover .rs-glint::after { animation: none !important; }
    .rs-title { color: ${BURGUNDY}; background: none; }
    .rs-tile, .rs-tile:hover { transform: none; transition: none; }
  }
`;

function ReelMedia({ reel }) {
  const videoRef = useRef(null);
  const [shouldLoad, setShouldLoad] = useState(false); // attach src once, when first visible
  const [isVisible, setIsVisible] = useState(false);

  const canPlay = isDirectVideoUrl(reel.videoUrl);

  // Track visibility of the tile
  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        setIsVisible(entry.isIntersecting);
        if (entry.isIntersecting) setShouldLoad(true);
      },
      { threshold: 0.5 }
    );

    observer.observe(video);
    return () => observer.disconnect();
  }, [canPlay]);

  // Play while visible (after src is attached), pause otherwise
  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    video.muted = true; // React's `muted` prop doesn't always set the attribute; iOS needs it
    if (shouldLoad && isVisible) {
      video.play().catch(() => {});
    } else {
      video.pause();
    }
  }, [shouldLoad, isVisible]);

  if (canPlay) {
    return (
      <video
        ref={videoRef}
        src={shouldLoad ? reel.videoUrl : undefined}
        poster={reel.thumbnail || undefined}
        muted
        loop
        playsInline
        preload="none"
        className="absolute inset-0 w-full h-full object-cover"
      />
    );
  }

  // Fallback: thumbnail only
  return (
    <Image
      src={reel.thumbnail || '/placeholder.png'}
      alt={reel.title || 'Reel'}
      fill
      sizes="(max-width: 640px) 150px, 180px"
      className="object-cover motion-safe:group-hover:scale-110 transition-transform duration-700"
    />
  );
}

export default function ReelsSection({ reels }) {
  if (!reels?.length) return null;

  return (
    <section
      className="py-16 border-t"
      style={{ background: PAPER, borderColor: HAIRLINE, fontFamily: FONT_SANS }}
    >
      <style>{CSS}</style>

      <div className="max-w-6xl mx-auto px-4">
        {/* Heading: eyebrow, serif title, gem divider, text link */}
        <div className="rs-reveal text-center mb-12">
          <p
            className="text-[11px] font-semibold uppercase tracking-[4px]"
            style={{ color: GOLD }}
          >
            Watch &amp; Shop
          </p>
          <h2
            className="mt-3 text-2xl sm:text-4xl font-normal tracking-tight"
            style={{ fontFamily: FONT_SERIF }}
          >
            <span className="rs-title">Shop by Reels</span>
          </h2>

          <div className="flex items-center justify-center gap-3 mt-5" aria-hidden="true">
            <span className="rs-rule" />
            <span className="rs-gem" />
            <span className="rs-rule r" />
          </div>

          <a
            href="https://www.instagram.com/aari_by_shea_tirupur?vrfl=c3F4bjhqanJhcXV3"
            target="_blank"
            rel="noreferrer"
            className="rs-follow inline-flex items-center gap-2 mt-6 text-[12px] tracking-[1.5px] uppercase"
            style={{ color: INK }}
          >
            <Instagram size={14} strokeWidth={1.5} style={{ color: GOLD }} />
            <span>Follow us on Instagram</span>
          </a>
        </div>

        {/* Reels row: arched tiles, caption sits below the media */}
        <div className="rs-scroll flex gap-5 sm:gap-7 overflow-x-auto snap-x snap-mandatory pt-3 pb-6 px-2">
          {reels.map((reel) => {
            const hasVideo = isDirectVideoUrl(reel.videoUrl);
            return (
              <div
                key={reel._id}
                className="rs-tile rs-reveal min-w-[150px] sm:min-w-[180px] shrink-0 snap-start group"
              >
                <div className="rs-arch aspect-[9/16]">
                  <ReelMedia reel={reel} />
                  <div className="rs-glint" aria-hidden="true" />

                  {/* Clickable overlay: opens the reel on Instagram */}
                  <a
                    href={reel.instagramLink || '#'}
                    target="_blank"
                    rel="noreferrer"
                    aria-label={`Watch ${reel.title || 'reel'}`}
                    className="absolute inset-0 flex items-center justify-center"
                  >
                    {/* Play icon only when there's no autoplaying video */}
                    {!hasVideo && (
                      <span className="rs-play">
                        <Play size={15} fill="currentColor" strokeWidth={0} className="ml-0.5" />
                      </span>
                    )}
                  </a>
                </div>

                {/* Caption + text CTA */}
                <div className="pt-5 text-center">
                  {reel.product?.name && (
                    <p
                      className="rs-name text-[13px] tracking-wide line-clamp-1"
                      style={{ color: INK, fontFamily: FONT_SERIF }}
                    >
                      {reel.product.name}
                    </p>
                  )}
                  {reel.product?.slug && (
                    <Link href={`/product/${reel.product.slug}`} className="rs-shop">
                      Shop now
                    </Link>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}