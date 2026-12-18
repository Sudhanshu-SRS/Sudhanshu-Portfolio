import axios from 'axios';
import { motion } from 'framer-motion';
import { useEffect, useRef, useState } from 'react';
import { ArrowUpRight, Code2, Globe, Terminal } from 'lucide-react';

const normalizeUrl = (url) => {
  if (!url || typeof url !== 'string') return '';
  const trimmed = url.trim();
  if (!trimmed) return '';
  return /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
};

const getHostname = (url) => {
  const normalized = normalizeUrl(url);
  if (!normalized) return '';
  try {
    return new URL(normalized).hostname.replace(/^www\./, '');
  } catch {
    return '';
  }
};

function ProjectCard({ project, index }) {
  const cardRef = useRef(null);
  const [coords, setCoords] = useState({ x: 0, y: 0 });

  const href = normalizeUrl(project.liveLink);
  const hostname = getHostname(project.liveLink);
  const indexLabel = String(index + 1).padStart(2, '0');

  const handleMouseMove = (e) => {
    if (!cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    setCoords({ x: e.clientX - rect.left, y: e.clientY - rect.top });
  };

  const WrapperTag = href ? 'a' : 'div';
  const wrapperProps = href
    ? {
        href,
        target: '_blank',
        rel: 'noopener noreferrer',
        'aria-label': `Open ${project.title} live project`,
      }
    : {};

  return (
    <motion.div
      initial={{ opacity: 0, y: 36 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-50px' }}
      transition={{ duration: 0.55, delay: index * 0.08, ease: [0.16, 1, 0.3, 1] }}
      className="will-change-transform h-full"
    >
      <WrapperTag
        ref={cardRef}
        onMouseMove={handleMouseMove}
        {...wrapperProps}
        className={`group relative flex flex-col rounded-3xl bg-[#101014]/90 border border-white/[0.08]
                    backdrop-blur-xl overflow-hidden transition-all duration-500 h-full
                    hover:border-indigo-400/40 hover:-translate-y-1.5
                    hover:shadow-[0_24px_70px_-20px_rgba(99,102,241,0.28)]
                    focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400/70
                    ${href ? 'cursor-pointer' : 'cursor-default'}`}
      >
        {/* Cursor-following radial spotlight */}
        <div
          className="pointer-events-none absolute inset-0 z-10 opacity-0 group-hover:opacity-100 transition-opacity duration-300"
          style={{
            background: `radial-gradient(280px circle at ${coords.x}px ${coords.y}px, rgba(99, 102, 241, 0.12), transparent 65%)`,
          }}
        />

        {/* Preview Media + Hover Engineering Overlay */}
        <div className="relative w-full aspect-[16/10] overflow-hidden bg-black/70 border-b border-white/[0.06]">
          <img
            src={project.image}
            alt={project.title}
            loading="lazy"
            className="object-cover w-full h-full opacity-90 group-hover:scale-105 group-hover:opacity-100 transition-all duration-700 ease-[cubic-bezier(0.33,1,0.68,1)]"
          />

          {/* Top subtle gradient so floating pills stay legible */}
          <div className="pointer-events-none absolute inset-x-0 top-0 h-20 bg-gradient-to-b from-black/70 via-black/30 to-transparent" />

          {/* Floating top badges */}
          <div className="absolute top-3.5 inset-x-3.5 z-20 flex items-center justify-between gap-2">
            <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-full bg-black/60 backdrop-blur-md border border-white/10">
              <span className="text-[11px] font-mono font-semibold text-white/80">
                {indexLabel}
              </span>
              {href && (
                <>
                  <span className="h-2.5 w-px bg-white/15" />
                  <span className="inline-flex items-center gap-1 text-[10px] font-medium uppercase tracking-wider text-emerald-300">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                    Live
                  </span>
                </>
              )}
            </div>

            {project.role && (
              <span className="max-w-[60%] truncate text-[11px] px-3 py-1 rounded-full bg-indigo-500/20 border border-indigo-400/35 text-indigo-200 font-medium tracking-wide backdrop-blur-md shadow-[0_0_16px_rgba(99,102,241,0.25)]">
                {project.role}
              </span>
            )}
          </div>

          {/* Desktop Hover Overlay: reveals what was built + redirect prompt */}
          <div
            className="hidden md:flex flex-col justify-end absolute inset-0 z-20 p-6
                       bg-gradient-to-t from-[#07070c]/95 via-[#090910]/88 to-[#07070c]/55
                       backdrop-blur-[6px] opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100
                       transition-all duration-300 ease-out"
          >
            <div className="translate-y-4 group-hover:translate-y-0 group-focus-visible:translate-y-0 transition-transform duration-300 ease-out space-y-3">
              <div className="inline-flex items-center gap-1.5 text-[11px] font-mono uppercase tracking-[0.18em] text-indigo-300">
                <Terminal className="w-3.5 h-3.5" />
                <span>What I Built</span>
              </div>

              <p className="text-sm lg:text-[15px] text-white/90 leading-relaxed line-clamp-4">
                {project.work || 'End-to-end architecture, UI engineering, and production deployment.'}
              </p>

              {href && (
                <div className="pt-2 flex items-center justify-between border-t border-white/10">
                  <span className="inline-flex items-center gap-1.5 text-xs font-mono text-white/60 truncate">
                    <Globe className="w-3.5 h-3.5 text-indigo-400 shrink-0" />
                    <span className="truncate">{hostname}</span>
                  </span>

                  <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-indigo-500 text-white text-xs font-semibold shadow-[0_0_20px_rgba(99,102,241,0.45)] shrink-0">
                    <span>Visit Live</span>
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </span>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Card Footer */}
        <div className="relative z-20 flex flex-col flex-1 justify-between gap-4 p-5 sm:p-6">
          <div className="flex items-start justify-between gap-4">
            <div className="min-w-0">
              <h3 className="text-xl sm:text-2xl font-semibold text-white tracking-tight group-hover:text-indigo-300 transition-colors duration-300 truncate">
                {project.title}
              </h3>

              {/* Desktop subline: subtle prompt before hover, domain on hover */}
              <div className="hidden md:flex items-center gap-2 mt-1.5 text-xs text-white/45">
                {hostname && (
                  <>
                    <span className="font-mono text-white/55 truncate">{hostname}</span>
                    <span>•</span>
                  </>
                )}
                <span className="group-hover:text-indigo-300 transition-colors">
                  <span className="group-hover:hidden">Hover for engineering details</span>
                  <span className="hidden group-hover:inline">Click card to open live site</span>
                </span>
              </div>
            </div>

            {href && (
              <div
                aria-hidden="true"
                className="w-10 h-10 sm:w-11 sm:h-11 shrink-0 flex items-center justify-center rounded-full
                           bg-white/[0.04] border border-white/10 text-white/70
                           group-hover:bg-indigo-500 group-hover:border-indigo-400 group-hover:text-white
                           group-hover:scale-105 transition-all duration-300"
              >
                <ArrowUpRight className="w-4 h-4 sm:w-5 sm:h-5 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
              </div>
            )}
          </div>

          {/* Mobile Description & Tap CTA (since touch devices don't hover) */}
          <div className="md:hidden space-y-3 pt-1 border-t border-white/[0.06]">
            {project.work && (
              <p className="text-sm text-white/65 leading-relaxed pt-2">
                {project.work}
              </p>
            )}
            {href && (
              <div className="flex items-center justify-between text-xs">
                <span className="inline-flex items-center gap-1.5 font-mono text-white/50 truncate">
                  <Globe className="w-3.5 h-3.5 text-indigo-400 shrink-0" />
                  <span className="truncate">{hostname}</span>
                </span>
                <span className="inline-flex items-center gap-1 font-medium text-indigo-300 shrink-0">
                  Open Project
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </span>
              </div>
            )}
          </div>
        </div>
      </WrapperTag>
    </motion.div>
  );
}

export default function Projects() {
  const [projects, setProjects] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const backendUrl = import.meta.env.VITE_BACKEND_URL || 'http://localhost:5000';

  useEffect(() => {
    let active = true;

    const fetchProjects = async () => {
      try {
        const res = await axios.get(`${backendUrl}/api/projects`);
        if (active) {
          setProjects(Array.isArray(res.data) ? res.data : []);
        }
      } catch (error) {
        console.error('Failed to fetch projects:', error);
      } finally {
        if (active) setIsLoading(false);
      }
    };

    fetchProjects();
    return () => {
      active = false;
    };
  }, [backendUrl]);

  return (
    <section
      id="work"
      className="relative z-20 bg-[#0a0a0a] py-24 md:py-32 px-5 sm:px-8 lg:px-24 overflow-hidden"
    >
      {/* Subtle section ambient light */}
      <div className="pointer-events-none absolute top-24 right-0 w-[460px] h-[460px] bg-indigo-500/[0.06] rounded-full blur-[130px]" />

      <div className="relative z-10 max-w-7xl mx-auto">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-80px' }}
          transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
          className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12 md:mb-16"
        >
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full border border-white/10 bg-white/[0.03] backdrop-blur-md mb-5">
              <Code2 className="w-3.5 h-3.5 text-indigo-400" />
              <span className="text-[11px] sm:text-xs font-medium uppercase tracking-[0.2em] text-white/70">
                Engineering Case Studies
              </span>
            </div>

            <div className="flex flex-wrap gap-x-3 gap-y-1 text-3xl sm:text-5xl md:text-6xl font-light text-white/90 tracking-tight">
              <div className="overflow-hidden">
                <motion.span
                  initial={{ y: '100%', opacity: 0 }}
                  whileInView={{ y: '0%', opacity: 1 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
                  className="inline-block"
                >
                  Selected
                </motion.span>
              </div>

              <div className="overflow-hidden">
                <motion.span
                  initial={{ y: '100%', opacity: 0 }}
                  whileInView={{ y: '0%', opacity: 1 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.6, delay: 0.12, ease: [0.16, 1, 0.3, 1] }}
                  className="inline-block font-semibold text-white drop-shadow-[0_0_16px_rgba(255,255,255,0.22)]"
                >
                  Work
                </motion.span>
              </div>
            </div>

            <p className="mt-4 text-sm sm:text-base text-white/50 leading-relaxed">
              Full-stack applications and production systems I&apos;ve architected and shipped. Hover any project to inspect what I built, or click to launch live.
            </p>
          </div>

          {!isLoading && projects.length > 0 && (
            <div className="inline-flex items-center gap-2 self-start md:self-auto px-4 py-2 rounded-full bg-white/[0.03] border border-white/[0.08] text-xs font-mono text-white/60 shrink-0">
              <span className="w-2 h-2 rounded-full bg-indigo-400" />
              <span>{String(projects.length).padStart(2, '0')} Shipped Projects</span>
            </div>
          )}
        </motion.div>

        {/* Loading Skeletons */}
        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 lg:gap-8">
            {Array.from({ length: 4 }).map((_, idx) => (
              <div
                key={idx}
                className="rounded-3xl bg-white/[0.02] border border-white/[0.07] overflow-hidden animate-pulse"
              >
                <div className="w-full aspect-[16/10] bg-white/[0.04]" />
                <div className="p-6 space-y-3">
                  <div className="h-6 w-2/3 rounded-lg bg-white/[0.06]" />
                  <div className="h-4 w-1/2 rounded-lg bg-white/[0.04]" />
                </div>
              </div>
            ))}
          </div>
        ) : projects.length === 0 ? (
          <div className="rounded-3xl border border-white/[0.08] bg-white/[0.02] p-10 text-center text-white/50 text-sm">
            Projects are currently being updated. Check back shortly.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 lg:gap-8">
            {projects.map((project, idx) => (
              <ProjectCard
                key={project._id || project.title || idx}
                project={project}
                index={idx}
              />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
