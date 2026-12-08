import { useEffect, useRef, useState, useCallback } from 'react';
import { useScroll, useTransform, useMotionValueEvent, motion } from 'framer-motion';
import Overlay from './Overlay';

const FRAME_COUNT = 120;
const CONCURRENCY = 6;

const getFramePath = (index) => {
  const paddedIndex = index.toString().padStart(3, '0');
  return `/sequence/frame_${paddedIndex}_delay-0.07s.webp`;
};

const isFrameReady = (img) => Boolean(img && img.complete && img.naturalWidth > 0);

// Load keyframes first so scrubbing works immediately, then fill in remaining frames
const buildProgressiveOrder = () => {
  const seen = new Set([0]);
  const order = [];
  const pushPass = (step) => {
    for (let i = 0; i < FRAME_COUNT; i += step) {
      if (!seen.has(i)) {
        seen.add(i);
        order.push(i);
      }
    }
  };

  pushPass(8);
  pushPass(4);
  pushPass(2);
  pushPass(1);
  return order;
};

const PROGRESSIVE_ORDER = buildProgressiveOrder();

const findNearestLoadedFrame = (targetIdx, images) => {
  if (isFrameReady(images[targetIdx])) return targetIdx;

  for (let offset = 1; offset < FRAME_COUNT; offset++) {
    const prev = targetIdx - offset;
    if (prev >= 0 && isFrameReady(images[prev])) return prev;

    const next = targetIdx + offset;
    if (next < FRAME_COUNT && isFrameReady(images[next])) return next;
  }

  return -1;
};

export default function ScrollyCanvas() {
  const canvasRef = useRef(null);
  const containerRef = useRef(null);
  const wrapperRef = useRef(null);
  const imagesRef = useRef(new Array(FRAME_COUNT));
  const currentFrameRef = useRef(0);
  const drawnFrameRef = useRef(-1);
  const canvasReadyRef = useRef(false);
  const [isCanvasReady, setIsCanvasReady] = useState(false);

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start start', 'end end'],
  });

  const frameIndex = useTransform(scrollYProgress, [0, 1], [0, FRAME_COUNT - 1]);
  // ✅ Scale is now on the WRAPPER DIV — canvas itself always fills 100%
  const scale = useTransform(scrollYProgress, [0, 0.4, 0.7, 1], [1, 1.3, 1.6, 1]);

  // ─── Draw a single frame (falling back to nearest loaded frame) ────────
  const drawFrame = useCallback((targetIndex) => {
    const canvas = canvasRef.current;
    if (!canvas) return false;

    const actualIndex = findNearestLoadedFrame(targetIndex, imagesRef.current);
    if (actualIndex === -1) return false;

    const img = imagesRef.current[actualIndex];
    const ctx = canvas.getContext('2d');
    if (!ctx) return false;

    // Use the canvas's actual rendered size (set by CSS width:100% height:100%)
    const width = canvas.offsetWidth;
    const height = canvas.offsetHeight;
    if (!width || !height) return false;

    const dpr = window.devicePixelRatio || 1;

    // Only resize the internal buffer when needed (avoid layout thrash)
    if (canvas.width !== Math.round(width * dpr) || canvas.height !== Math.round(height * dpr)) {
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
    }

    ctx.save();
    ctx.scale(dpr, dpr);
    ctx.clearRect(0, 0, width, height);

    // "cover" — fill the canvas, cropping from center
    const imgAspect = img.naturalWidth / img.naturalHeight;
    const canvasAspect = width / height;

    let drawWidth, drawHeight, offsetX, offsetY;
    if (canvasAspect > imgAspect) {
      // Canvas is wider → fit width, crop top/bottom
      drawWidth = width;
      drawHeight = width / imgAspect;
      offsetX = 0;
      offsetY = (height - drawHeight) / 2;
    } else {
      // Canvas is taller/narrower → fit height, crop left/right
      drawHeight = height;
      drawWidth = height * imgAspect;
      offsetX = (width - drawWidth) / 2;
      offsetY = 0;
    }

    ctx.drawImage(img, offsetX, offsetY, drawWidth, drawHeight);
    ctx.restore();

    drawnFrameRef.current = actualIndex;
    if (!canvasReadyRef.current) {
      canvasReadyRef.current = true;
      setIsCanvasReady(true);
    }

    return true;
  }, []);

  // ─── Progressive frame loader (frame 0 first, then keyframes → full) ──
  useEffect(() => {
    let cancelled = false;

    const loadFrame = (index, highPriority = false) =>
      new Promise((resolve) => {
        if (isFrameReady(imagesRef.current[index])) {
          resolve(true);
          return;
        }

        const img = new Image();
        img.decoding = 'async';
        if (highPriority) {
          img.fetchPriority = 'high';
        }

        img.onload = () => {
          if (cancelled) {
            resolve(false);
            return;
          }
          imagesRef.current[index] = img;

          // Draw immediately if nothing is drawn yet or this frame improves the current scroll frame
          const target = currentFrameRef.current;
          const drawn = drawnFrameRef.current;
          if (
            drawn === -1 ||
            index === target ||
            Math.abs(index - target) < Math.abs(drawn - target)
          ) {
            drawFrame(target);
          }
          resolve(true);
        };

        img.onerror = () => {
          resolve(false);
        };

        img.src = getFramePath(index);
      });

    const loadAll = async () => {
      // Prioritize frame 0 so the hero image paints immediately
      await loadFrame(0, true);
      if (cancelled) return;

      let cursor = 0;
      const worker = async () => {
        while (!cancelled && cursor < PROGRESSIVE_ORDER.length) {
          const nextIdx = PROGRESSIVE_ORDER[cursor++];
          await loadFrame(nextIdx, false);
        }
      };

      const workers = Array.from(
        { length: Math.min(CONCURRENCY, PROGRESSIVE_ORDER.length) },
        () => worker()
      );
      await Promise.all(workers);
    };

    loadAll();

    return () => {
      cancelled = true;
    };
  }, [drawFrame]);

  // ─── Redraw on resize ────────────────────────────────────────────────
  useEffect(() => {
    const handleResize = () => {
      drawFrame(currentFrameRef.current);
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, [drawFrame]);

  // ─── Scroll-driven frame updates ─────────────────────────────────────
  useMotionValueEvent(frameIndex, 'change', (latest) => {
    const idx = Math.max(0, Math.min(FRAME_COUNT - 1, Math.round(latest)));
    currentFrameRef.current = idx;
    drawFrame(idx);
  });

  const handlePosterLoad = useCallback(
    (e) => {
      if (!isFrameReady(imagesRef.current[0])) {
        imagesRef.current[0] = e.currentTarget;
      }
      drawFrame(currentFrameRef.current);
    },
    [drawFrame]
  );

  return (
    // ✅ NO overflow:hidden on the section — it's the scroll target
    <section ref={containerRef} className="relative bg-[#121212]" style={{ height: '500vh' }}>
      {/* sticky viewport — use 100dvh to exclude mobile browser chrome */}
      <div
        className="sticky top-0 w-full"
        style={{ height: '100dvh', overflow: 'hidden' }}
      >
        {/* ✅ Scale transform on the WRAPPER, not the canvas */}
        <motion.div
          ref={wrapperRef}
          style={{ scale }}
          className="absolute inset-0 origin-center"
        >
          {/* Instant first-frame poster before canvas paints */}
          {!isCanvasReady && (
            <img
              src={getFramePath(0)}
              alt=""
              aria-hidden="true"
              fetchPriority="high"
              decoding="sync"
              onLoad={handlePosterLoad}
              className="absolute inset-0 w-full h-full object-cover opacity-80 pointer-events-none select-none"
            />
          )}

          {/* Canvas fills the wrapper exactly — no 100vw / 100vh */}
          <canvas
            ref={canvasRef}
            className="opacity-80"
            style={{
              display: 'block',
              width: '100%',
              height: '100%',
            }}
          />
        </motion.div>

        <Overlay scrollYProgress={scrollYProgress} />
      </div>
    </section>
  );
}
