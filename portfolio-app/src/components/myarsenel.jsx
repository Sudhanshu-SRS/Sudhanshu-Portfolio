"use client";

import { useRef, useState } from "react";
import { motion, useInView } from "framer-motion";
import {
  FaReact,
  FaNodeJs,
  FaGitAlt,
  FaDocker,
  FaAws,
} from "react-icons/fa";
import {
  SiNextdotjs,
  SiTypescript,
  SiMongodb,
  SiPostgresql,
  SiFirebase,
  SiTailwindcss,
  SiFramer,
  SiExpo,
  SiGraphql,
  SiRedux,
  SiExpress,
  SiRedis,
  SiGithubactions,
  SiJsonwebtokens,
} from "react-icons/si";
import {
  Layers,
  Server,
  Database,
  Cloud,
  Smartphone,
  Zap,
  Globe,
  Sparkles,
} from "lucide-react";

const CATEGORIES = [
  {
    id: "frontend",
    shortLabel: "Frontend",
    title: "Frontend Architecture",
    subtitle: "Reactive interfaces, SSR & motion systems",
    icon: Layers,
    accentGlow: "rgba(34, 211, 238, 0.14)",
    badgeClass: "text-cyan-300 border-cyan-400/25 bg-cyan-500/10",
    dotClass: "bg-cyan-400",
    gridSpan: "lg:col-span-3",
    tileGridClass: "grid-cols-2 sm:grid-cols-3",
    tech: [
      { name: "React", role: "UI Library", icon: FaReact, iconColor: "text-[#61DAFB]" },
      { name: "Next.js", role: "SSR / Full-Stack", icon: SiNextdotjs, iconColor: "text-white" },
      { name: "TypeScript", role: "Type Safety", icon: SiTypescript, iconColor: "text-[#3178C6]" },
      { name: "Tailwind CSS", role: "Design System", icon: SiTailwindcss, iconColor: "text-[#06B6D4]" },
      { name: "Framer Motion", role: "Animations", icon: SiFramer, iconColor: "text-white" },
      { name: "Redux", role: "State Mgmt", icon: SiRedux, iconColor: "text-[#764ABC]" },
    ],
  },
  {
    id: "backend",
    shortLabel: "Backend",
    title: "Backend & APIs",
    subtitle: "Scalable services, auth & data transport",
    icon: Server,
    accentGlow: "rgba(16, 185, 129, 0.14)",
    badgeClass: "text-emerald-300 border-emerald-400/25 bg-emerald-500/10",
    dotClass: "bg-emerald-400",
    gridSpan: "lg:col-span-3",
    tileGridClass: "grid-cols-2 sm:grid-cols-3",
    tech: [
      { name: "Node.js", role: "JS Runtime", icon: FaNodeJs, iconColor: "text-[#5FA04E]" },
      { name: "Express", role: "REST Framework", icon: SiExpress, iconColor: "text-white" },
      { name: "GraphQL", role: "Typed APIs", icon: SiGraphql, iconColor: "text-[#E10098]" },
      { name: "REST API", role: "HTTP Services", icon: Zap, iconColor: "text-emerald-400" },
      { name: "JWT Auth", role: "Security", icon: SiJsonwebtokens, iconColor: "text-amber-400" },
    ],
  },
  {
    id: "database",
    shortLabel: "Databases",
    title: "Data & Caching",
    subtitle: "Document, relational & in-memory stores",
    icon: Database,
    accentGlow: "rgba(245, 158, 11, 0.14)",
    badgeClass: "text-amber-300 border-amber-400/25 bg-amber-500/10",
    dotClass: "bg-amber-400",
    gridSpan: "lg:col-span-2",
    tileGridClass: "grid-cols-2",
    tech: [
      { name: "MongoDB", role: "NoSQL Store", icon: SiMongodb, iconColor: "text-[#47A248]" },
      { name: "PostgreSQL", role: "Relational SQL", icon: SiPostgresql, iconColor: "text-[#60A5FA]" },
      { name: "Redis", role: "In-Memory Cache", icon: SiRedis, iconColor: "text-[#EF4444]" },
      { name: "Firebase", role: "Realtime BaaS", icon: SiFirebase, iconColor: "text-[#FFCA28]" },
    ],
  },
  {
    id: "devops",
    shortLabel: "DevOps & Cloud",
    title: "DevOps & Cloud",
    subtitle: "Containers, pipelines & deployments",
    icon: Cloud,
    accentGlow: "rgba(99, 102, 241, 0.16)",
    badgeClass: "text-indigo-300 border-indigo-400/25 bg-indigo-500/10",
    dotClass: "bg-indigo-400",
    gridSpan: "lg:col-span-2",
    tileGridClass: "grid-cols-2",
    tech: [
      { name: "Docker", role: "Containers", icon: FaDocker, iconColor: "text-[#2496ED]" },
      { name: "AWS", role: "Cloud Infra", icon: FaAws, iconColor: "text-[#FF9900]" },
      { name: "Git", role: "Version Control", icon: FaGitAlt, iconColor: "text-[#F05032]" },
      { name: "CI/CD", role: "Automation", icon: SiGithubactions, iconColor: "text-indigo-400" },
    ],
  },
  {
    id: "mobile",
    shortLabel: "Mobile",
    title: "Mobile & Web Apps",
    subtitle: "Cross-platform & installable experiences",
    icon: Smartphone,
    accentGlow: "rgba(168, 85, 247, 0.15)",
    badgeClass: "text-purple-300 border-purple-400/25 bg-purple-500/10",
    dotClass: "bg-purple-400",
    gridSpan: "lg:col-span-2",
    tileGridClass: "grid-cols-2 sm:grid-cols-3 lg:grid-cols-2",
    tech: [
      { name: "React Native", role: "iOS & Android", icon: FaReact, iconColor: "text-[#61DAFB]" },
      { name: "Expo", role: "Native Tooling", icon: SiExpo, iconColor: "text-white" },
      { name: "PWA", role: "Offline-First", icon: Globe, iconColor: "text-purple-400" },
    ],
  },
];

const ALL_TECH = CATEGORIES.flatMap((cat) => cat.tech);

function TechTile({ tech, accentGlow }) {
  const tileRef = useRef(null);
  const [coords, setCoords] = useState({ x: 0, y: 0 });
  const Icon = tech.icon;

  const handleMouseMove = (e) => {
    if (!tileRef.current) return;
    const rect = tileRef.current.getBoundingClientRect();
    setCoords({ x: e.clientX - rect.left, y: e.clientY - rect.top });
  };

  return (
    <motion.div
      ref={tileRef}
      onMouseMove={handleMouseMove}
      whileHover={{ y: -2 }}
      whileTap={{ scale: 0.97 }}
      className="group/tile relative flex items-center gap-3 p-3 sm:p-3.5 rounded-2xl
                 bg-white/[0.025] border border-white/[0.07]
                 hover:bg-white/[0.05] hover:border-white/20
                 transition-colors duration-300 overflow-hidden select-none"
    >
      {/* Cursor spotlight (desktop hover) */}
      <div
        className="pointer-events-none absolute inset-0 opacity-0 group-hover/tile:opacity-100 transition-opacity duration-300"
        style={{
          background: `radial-gradient(90px circle at ${coords.x}px ${coords.y}px, ${accentGlow}, transparent 70%)`,
        }}
      />

      <div className="relative z-10 flex h-9 w-9 sm:h-10 sm:w-10 shrink-0 items-center justify-center rounded-xl bg-black/50 border border-white/[0.08] group-hover/tile:border-white/20 transition-colors">
        <Icon className={`text-lg sm:text-xl ${tech.iconColor} transition-transform duration-300 group-hover/tile:scale-110`} />
      </div>

      <div className="relative z-10 min-w-0">
        <p className="text-xs sm:text-sm font-semibold text-white/90 truncate group-hover/tile:text-white transition-colors">
          {tech.name}
        </p>
        <p className="text-[11px] text-white/40 truncate group-hover/tile:text-white/60 transition-colors">
          {tech.role}
        </p>
      </div>
    </motion.div>
  );
}

function CategoryBentoCard({ cat, index, isFiltered }) {
  const CategoryIcon = cat.icon;

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.97 }}
      transition={{ duration: 0.45, delay: index * 0.06, ease: [0.16, 1, 0.3, 1] }}
      className={`group/card relative rounded-3xl bg-[#0c0c10]/90 border border-white/[0.08]
                  hover:border-white/[0.16] p-5 sm:p-6 md:p-7 overflow-hidden backdrop-blur-xl
                  transition-colors duration-300 ${isFiltered ? "col-span-full" : cat.gridSpan}`}
    >
      {/* Subtle top-right category ambient glow */}
      <div
        className="pointer-events-none absolute -top-24 -right-24 h-56 w-56 rounded-full blur-3xl opacity-60 group-hover/card:opacity-100 transition-opacity duration-500"
        style={{ background: cat.accentGlow }}
      />

      {/* Card Header */}
      <div className="relative z-10 flex items-start justify-between gap-4 mb-5 sm:mb-6">
        <div className="flex items-start gap-3.5 min-w-0">
          <div className={`flex h-10 w-10 sm:h-11 sm:w-11 shrink-0 items-center justify-center rounded-2xl border ${cat.badgeClass}`}>
            <CategoryIcon className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <h3 className="text-base sm:text-lg font-semibold text-white tracking-tight truncate">
              {cat.title}
            </h3>
            <p className="text-xs sm:text-sm text-white/45 mt-0.5 line-clamp-1">
              {cat.subtitle}
            </p>
          </div>
        </div>

        <span className="shrink-0 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-mono text-white/50 bg-white/[0.04] border border-white/[0.08]">
          <span className={`w-1.5 h-1.5 rounded-full ${cat.dotClass}`} />
          {String(cat.tech.length).padStart(2, "0")}
        </span>
      </div>

      {/* Tech Tiles Grid */}
      <div
        className={`relative z-10 grid gap-2.5 sm:gap-3 ${
          isFiltered ? "grid-cols-2 sm:grid-cols-3" : cat.tileGridClass
        }`}
      >
        {cat.tech.map((tech) => (
          <TechTile key={tech.name} tech={tech} accentGlow={cat.accentGlow} />
        ))}
      </div>
    </motion.div>
  );
}

const MyArsenal = () => {
  const sectionRef = useRef(null);
  const isInView = useInView(sectionRef, { once: true, amount: 0.1 });
  const [activeTab, setActiveTab] = useState("all");

  const visibleCategories =
    activeTab === "all"
      ? CATEGORIES
      : CATEGORIES.filter((cat) => cat.id === activeTab);

  return (
    <section
      ref={sectionRef}
      id="arsenal"
      className="relative w-full bg-[#050507] py-24 md:py-32 px-5 sm:px-8 lg:px-24 overflow-hidden selection:bg-indigo-500/20"
    >
      {/* Subtle architectural background glow */}
      <div className="pointer-events-none absolute top-0 left-1/2 -translate-x-1/2 w-[min(90vw,780px)] h-[360px] bg-indigo-500/[0.07] rounded-full blur-[120px]" />
      <div className="pointer-events-none absolute bottom-0 right-1/4 w-[420px] h-[420px] bg-cyan-500/[0.05] rounded-full blur-[130px]" />

      <div className="relative z-10 max-w-7xl mx-auto">
        {/* Section Header */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={isInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 24 }}
          transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
          className="text-center max-w-2xl mx-auto mb-10 md:mb-14"
        >
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full border border-white/10 bg-white/[0.03] backdrop-blur-md mb-5">
            <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
            <span className="text-[11px] sm:text-xs font-medium uppercase tracking-[0.2em] text-white/70">
              Tech Stack & Tooling
            </span>
          </div>

          <h2 className="text-3xl sm:text-5xl md:text-6xl font-light tracking-tight text-white/90">
            My{" "}
            <span className="font-semibold text-white drop-shadow-[0_0_20px_rgba(255,255,255,0.2)]">
              Arsenal
            </span>
          </h2>

          <p className="mt-4 text-sm sm:text-base text-white/50 leading-relaxed">
            Production-tested frameworks, backend runtimes, and cloud tools I use to architect fast, reliable software.
          </p>
        </motion.div>

        {/* Responsive Category Filter Tabs */}
        <div className="mb-8 md:mb-10 flex justify-start sm:justify-center overflow-x-auto no-scrollbar pb-1 -mx-5 px-5 sm:mx-0 sm:px-0">
          <div className="inline-flex items-center gap-1.5 p-1.5 rounded-2xl bg-white/[0.03] border border-white/[0.08] backdrop-blur-md">
            <button
              type="button"
              onClick={() => setActiveTab("all")}
              className={`relative px-3.5 sm:px-4 py-2 rounded-xl text-xs sm:text-sm font-medium whitespace-nowrap transition-colors cursor-pointer ${
                activeTab === "all" ? "text-white" : "text-white/50 hover:text-white/80"
              }`}
            >
              {activeTab === "all" && (
                <motion.span
                  layoutId="arsenalFilterPill"
                  transition={{ type: "spring", stiffness: 380, damping: 32 }}
                  className="absolute inset-0 rounded-xl bg-white/[0.1] border border-white/15"
                />
              )}
              <span className="relative z-10">All ({ALL_TECH.length})</span>
            </button>

            {CATEGORIES.map((cat) => {
              const isActive = activeTab === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setActiveTab(cat.id)}
                  className={`relative px-3.5 sm:px-4 py-2 rounded-xl text-xs sm:text-sm font-medium whitespace-nowrap transition-colors cursor-pointer ${
                    isActive ? "text-white" : "text-white/50 hover:text-white/80"
                  }`}
                >
                  {isActive && (
                    <motion.span
                      layoutId="arsenalFilterPill"
                      transition={{ type: "spring", stiffness: 380, damping: 32 }}
                      className="absolute inset-0 rounded-xl bg-white/[0.1] border border-white/15"
                    />
                  )}
                  <span className="relative z-10">{cat.shortLabel}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Bento Architecture Grid */}
        <div
          className={`grid grid-cols-1 gap-4 sm:gap-5 lg:gap-6 ${
            activeTab === "all" ? "lg:grid-cols-6" : "max-w-3xl mx-auto"
          }`}
        >
          {visibleCategories.map((cat, idx) => (
            <CategoryBentoCard
              key={cat.id}
              cat={cat}
              index={idx}
              isFiltered={activeTab !== "all"}
            />
          ))}
        </div>

        {/* Sleek Continuous Engineering Stack Ticker */}
        <div className="relative mt-12 md:mt-16 pt-8 border-t border-white/[0.06] overflow-hidden">
          <div className="pointer-events-none absolute left-0 top-0 bottom-0 w-12 sm:w-28 bg-gradient-to-r from-[#050507] to-transparent z-10" />
          <div className="pointer-events-none absolute right-0 top-0 bottom-0 w-12 sm:w-28 bg-gradient-to-l from-[#050507] to-transparent z-10" />

          <div
            className="flex w-max gap-3 sm:gap-4 animate-marquee"
            style={{ animation: "marquee 36s linear infinite" }}
          >
            {[...ALL_TECH, ...ALL_TECH].map((tech, idx) => {
              const Icon = tech.icon;
              return (
                <div
                  key={`${tech.name}-${idx}`}
                  className="inline-flex items-center gap-2.5 px-4 py-2 rounded-full bg-white/[0.025] border border-white/[0.07] text-xs sm:text-sm text-white/70 whitespace-nowrap"
                >
                  <Icon className={`text-sm sm:text-base ${tech.iconColor}`} />
                  <span>{tech.name}</span>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
};

export default MyArsenal;
