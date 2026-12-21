'use client';
import { TeamYearFilter } from '@/components/TeamYearFilter';
import { useEffect, useMemo, useState, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Instagram, Facebook, ExternalLink, ArrowUpRight, Droplet, HeartPulse, Menu, X, MapPin } from 'lucide-react';
import Link from 'next/link';
import Image from 'next/image';
import { SocietyLogo } from '@/components/PublicForm';
import { BrandMark } from '@/components/BrandMark';
import { API_BASE, imageSrc } from '@/lib/api';

interface EventItem {
  _id: string;
  title: string;
  description: string;
  date: string;
  time: string;
  location: string;
  imageUrl: string;
}

interface StoryItem {
  storyDate?: string;
  _id: string;
  title: string;
  description: string;
  imageUrl: string;
}

export default function Home() {
  const [events, setEvents] = useState<EventItem[]>([]);
  const [eventsLoading, setEventsLoading] = useState(true);
  const [stories, setStories] = useState<StoryItem[]>([]);
  const [storiesLoading, setStoriesLoading] = useState(true);
  const [team, setTeam] = useState<any[]>([]);
  const [teamError, setTeamError] = useState(false);
  const [teamLoading, setTeamLoading] = useState(true);
  const [selectedTeam, setSelectedTeam] = useState('');
  const categoryOf = (member: {category?: string; title?: string}) =>
    member.category?.trim() || ['Social Media', 'Data Management'].find(name =>
      member.title?.toLowerCase().includes(name.toLowerCase())) || 'General';
  const categories = Array.from(new Set(['Social Media', 'Data Management', ...team.map(categoryOf)]));
  const [year, setYear] = useState('');
  const visibleMembers = team.filter(m => (!year || m.year === year) && (!selectedTeam || categoryOf(m) === selectedTeam));
  const [mobileTeam, setMobileTeam] = useState(false);
  const [memberIndex, setMemberIndex] = useState(0);
  useEffect(() => {
    const query = window.matchMedia('(max-width: 767px)');
    const update = () => setMobileTeam(query.matches);
    update();
    query.addEventListener('change', update);
    return () => query.removeEventListener('change', update);
  }, []);
  const currentMember = Math.min(memberIndex, Math.max(visibleMembers.length - 1, 0));
  const displayedMembers = mobileTeam ? visibleMembers.slice(currentMember, currentMember + 1) : visibleMembers;
  const facebook = process.env.NEXT_PUBLIC_FACEBOOK_URL?.trim() || 'https://www.facebook.com/share/1Fd6j4BsdL/';

  // Slideshow state
  const [activeStory, setActiveStory] = useState(0);
  const [storyPaused, setStoryPaused] = useState(false);
  const [selectedStory, setSelectedStory] = useState<StoryItem | null>(null);
  // Fullscreen story lightbox (click image to open & scroll)
  const [lightboxStory, setLightboxStory] = useState<StoryItem | null>(null);
  const slideshowRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // Event detail expansion
  const [expandedEvent, setExpandedEvent] = useState<string | null>(null);

  // Mobile nav menu
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  useEffect(() => {
    let active = true;
    const loadEvents = async () => {
      try {
        const response = await fetch(`${API_BASE}/api/public/events`);
        const data = await response.json();
        if (active) setEvents(data.events || []);
      } catch {
        if (active) setEvents([]);
      } finally {
        if (active) setEventsLoading(false);
      }
    };
    loadEvents();
    return () => { active = false; };
  }, []);

  useEffect(() => {
    let active = true;
    const loadStories = async () => {
      try {
        const response = await fetch(`${API_BASE}/api/public/stories`);
        const data = await response.json();
        if (active) setStories(data.stories || []);
      } catch {
        if (active) setStories([]);
      } finally {
        if (active) setStoriesLoading(false);
      }
    };
    loadStories();
    return () => { active = false; };
  }, []);

  // Auto-advance slideshow
  const advanceSlide = useCallback(() => {
    if (stories.length > 1) {
      setActiveStory((prev) => (prev + 1) % stories.length);
    }
  }, [stories.length]);

  useEffect(() => {
    if (storyPaused || selectedStory || lightboxStory || stories.length <= 1) return;
    slideshowRef.current = setInterval(advanceSlide, 2500);
    return () => { if (slideshowRef.current) clearInterval(slideshowRef.current); };
  }, [storyPaused, selectedStory, lightboxStory, advanceSlide, stories.length]);

  const featuredEvents = useMemo(() => events.slice(0, 6), [events]);

  const toggleEvent = (id: string) => {
    setExpandedEvent((prev) => (prev === id ? null : id));
  };

  useEffect(() => {
  let active = true;

  const loadTeam = async () => {
    try {
      const res = await fetch(`${API_BASE}/api/public/team`);
      const data = await res.json();

      if (!res.ok || !Array.isArray(data.team)) throw new Error('Team unavailable');
      if (active) setTeam(data.team);
    } catch {
      if (active) setTeamError(true);
    } finally {
      if (active) setTeamLoading(false);
    }
  };

  loadTeam();
  return () => { active = false; };
}, []);



  const navigation = [
    { label: 'Mission', href: '#mission' },
    { label: 'Stories', href: '#stories' },
    { label: 'Events', href: '#events' },
    { label: 'Our Team', href: '#team' },
    { label: 'Volunteer', href: '/volunteer' },
  ];

  return (
    <div className="min-h-screen bg-white text-[#211e27] overflow-x-clip">
      <p dir="rtl" lang="ar" className="bg-rose-50 py-1 text-center font-serif text-base leading-6 text-rose-900">
        <span className="homepage-opening inline-block">بسم الله الرحمن الرحيم</span>
      </p>
      <nav aria-label="Main" className="sticky top-0 z-50 border-b border-black/5 bg-white/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-1 px-3 min-[375px]:px-5 sm:px-10 h-17 lg:h-21">
          <SocietyLogo />
          <div className="hidden lg:flex gap-9 text-sm font-medium">
            {navigation.map(item => <Link key={item.href} href={item.href} className="hover:text-[#c61939]">{item.label}</Link>)}
          </div>
          <div className="flex items-center gap-2">
            <Link href="/login" className="flex min-h-11 items-center whitespace-nowrap gap-1.5 text-sm font-semibold text-[#b71937] sm:px-4 sm:rounded-full sm:border sm:border-rose-200 hover:bg-rose-50">
              Staff portal <ArrowUpRight size={16} className="hidden min-[375px]:block" />
            </Link>
            <button type="button" aria-label="Toggle menu" aria-expanded={mobileNavOpen}
              onClick={() => setMobileNavOpen(v => !v)} className="lg:hidden grid size-11 place-items-center rounded-full bg-stone-100">
              {mobileNavOpen ? <X /> : <Menu />}
            </button>
          </div>
        </div>
        {mobileNavOpen && <div className="lg:hidden absolute inset-x-0 top-full bg-white px-5 py-3 shadow-lg max-h-[70dvh] overflow-y-auto">
          {navigation.map(item => <Link key={item.href} href={item.href} onClick={() => setMobileNavOpen(false)}
            className="block border-t border-stone-100 py-3 font-semibold">{item.label}</Link>)}
        </div>}
      </nav>

      <main>
        <section id="mission" className="relative mx-auto grid max-w-7xl items-center gap-7 px-5 py-9 sm:px-10 sm:py-14 lg:grid-cols-[1.25fr_1fr] lg:gap-12 lg:py-16 scroll-mt-24">
          <div className="text-center lg:text-left">
            <p className="flex items-center justify-center lg:justify-start gap-2 text-[11px] sm:text-xs font-semibold tracking-[.18em] uppercase text-[#ae1833]">
              <MapPin size={15} /> Quetta, Pakistan
            </p>
            <h1 className="mt-5 text-[clamp(2.25rem,10.9vw,4.8rem)] lg:text-[clamp(3.6rem,5.85vw,4.9rem)] font-extrabold leading-[1.04] tracking-[-.055em]">
              <span className="text-[#cb173a]">QIMS</span> Blood<br />Donors Society
            </h1>
            <div className="mt-7 sm:mt-9 flex justify-center lg:justify-start gap-2 sm:gap-4 text-[13px] min-[375px]:text-sm sm:text-base font-semibold">
              <Link href="/register" className="flex items-center justify-center gap-2 rounded-full bg-[#c91839] text-white px-2.5 min-[390px]:px-4 sm:px-7 min-h-12 sm:min-h-14 shadow-lg shadow-rose-900/15 hover:bg-[#a5122e]">
                <Droplet size={18} className="hidden min-[390px]:block" fill="currentColor" />Register as Donor
              </Link>
              <Link href="/request" className="flex items-center justify-center gap-2 rounded-full border border-stone-300 px-2.5 min-[390px]:px-4 sm:px-7 hover:bg-stone-50">
                Request Blood <ArrowUpRight size={18} className="hidden sm:block" />
              </Link>
            </div>
          </div>
          <div className="relative w-[94%] max-w-[490px] mx-auto aspect-[1.95] lg:aspect-[1.15]">
            <div className="absolute inset-0 translate-x-2 -translate-y-2 rounded-[100px_24px_100px_24px] lg:rounded-[50%_9%_50%_9%] border border-rose-200" />
            <Image src="/qims-campus.jpeg" alt="Quetta Institute of Medical Sciences campus" fill priority sizes="(max-width: 600px) 90vw, 490px"
              className="object-cover object-center rounded-[100px_24px_100px_24px] lg:rounded-[50%_9%_50%_9%]" />
            <div className="absolute -left-3 bottom-[8%] grid size-15 lg:size-22 place-items-center rounded-full bg-[#c91839] border-[5px] lg:border-[7px] border-white text-white">
              <HeartPulse className="size-7 lg:size-11" strokeWidth={1.6} />
            </div>
          </div>
        </section>

        <figure dir="rtl" className="bg-[#fff5f4] px-5 py-9 sm:py-12 text-center text-balance">
          <blockquote>
            <p lang="ar" className="font-serif text-[clamp(1.25rem,6.35vw,1.55rem)] sm:text-[2.15rem] leading-[1.85] text-[#9e1831]">وَمَنْ أَحْيَاهَا فَكَأَنَّمَا أَحْيَا النَّاسَ جَمِيعًا</p>
            <p lang="ur" className="mt-2 text-lg sm:text-[1.4rem] leading-[1.9]">اور جس نے کسی ایک کی جان بچائی، اس نے گویا تمام انسانوں کی جان بچا لی۔</p>
          </blockquote>
          <figcaption lang="ur" className="mt-3 flex items-center justify-center gap-3 text-[#a61936] before:w-10 before:h-px before:bg-rose-200 after:w-10 after:h-px after:bg-rose-200">سورۃ المائدہ، آیت ۳۲</figcaption>
        </figure>

      <section id="stories" className="relative py-10 sm:py-16 px-5 border-t border-stone-100 scroll-mt-20">
        <div className="max-w-7xl mx-auto">
          <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }} className="text-center mb-7">
            <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-balance">Moments That Matter</h2>
          </motion.div>

          {storiesLoading ? (
            <div className="h-[420px] sm:h-[520px] rounded-3xl border border-red-600/20 bg-gray-900/20 animate-pulse" />
          ) : stories.length === 0 ? (
            <p className="text-center text-stone-600">Check back soon for highlights from our community.</p>
          ) : (
            <div
              className="relative"
              onMouseEnter={() => setStoryPaused(true)}
              onMouseLeave={() => setStoryPaused(false)}
            >
              {/* Main slideshow area */}
              <div className="relative h-[420px] sm:h-[520px] rounded-3xl overflow-hidden border border-red-900/30">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={activeStory}
                    initial={{ opacity: 0, scale: 1.03 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.97 }}
                    transition={{ duration: 0.6, ease: 'easeInOut' }}
                    className="absolute inset-0"
                  >
                    <img
                      src={imageSrc(stories[activeStory].imageUrl)}
                      alt={stories[activeStory].title}
                      className="w-full h-full object-cover"
                    />
                    {/* Gradient overlays */}
                    <div className="absolute inset-0 bg-gradient-to-t from-black via-black/30 to-transparent" />
                    <div className="absolute inset-0 bg-gradient-to-r from-black/60 to-transparent" />
                  </motion.div>
                </AnimatePresence>

                {/* Story info — click to open fullscreen scrollable view */}
                <div
                  onClick={() => setLightboxStory(stories[activeStory])}
                  className="absolute inset-0 flex cursor-pointer flex-col justify-end p-8 md:p-12"
                >
                  <AnimatePresence mode="wait">
                    <motion.div
                      key={activeStory}
                      initial={{ opacity: 0, y: 16 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -8 }}
                      transition={{ duration: 0.4, delay: 0.15 }}
                      className="max-w-2xl"
                    >
                      <p className="text-xs uppercase tracking-[0.25em] text-red-400 font-semibold mb-2">
                        Story {activeStory + 1} of {stories.length}{stories[activeStory].storyDate && ' · ' + stories[activeStory].storyDate}
                      </p>
                      <h3 className="text-3xl md:text-5xl font-black text-white mb-3 leading-tight drop-shadow-lg">
                        {stories[activeStory].title}
                      </h3>
                      <p className="hidden sm:block max-w-xl text-sm md:text-base leading-relaxed text-gray-200 line-clamp-2 drop-shadow">
                        {stories[activeStory].description}
                      </p>
                      <span className="mt-3 inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-white/80">
                        <span className="h-1.5 w-1.5 rounded-full bg-red-500 animate-pulse" />
                        Click to view full story
                      </span>
                    </motion.div>
                  </AnimatePresence>
                </div>

                {/* Arrow navigation */}
                <button
                  onClick={() => { setSelectedStory(null); setActiveStory((prev) => (prev - 1 + stories.length) % stories.length); }}
                  className="absolute left-4 top-1/2 -translate-y-1/2 flex h-10 w-10 items-center justify-center rounded-full bg-black/40 border border-white/20 text-white backdrop-blur-sm hover:bg-black/60 transition-all z-10"
                  aria-label="Previous story"
                >
                  <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                  </svg>
                </button>
                <button
                  onClick={() => { setSelectedStory(null); setActiveStory((prev) => (prev + 1) % stories.length); }}
                  className="absolute right-4 top-1/2 -translate-y-1/2 flex h-10 w-10 items-center justify-center rounded-full bg-black/40 border border-white/20 text-white backdrop-blur-sm hover:bg-black/60 transition-all z-10"
                  aria-label="Next story"
                >
                  <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                  </svg>
                </button>

                {/* Progress bar */}
                <div className="absolute top-0 left-0 right-0 flex gap-1.5 p-4 z-10">
                  {stories.map((_, idx) => (
                    <button
                      key={idx}
                      onClick={() => { setSelectedStory(null); setActiveStory(idx); }}
                      className="relative flex-1 h-0.5 bg-white/20 rounded-full overflow-hidden"
                    >
                      {idx === activeStory && !storyPaused && !selectedStory && !lightboxStory && (
                        <motion.div
                          className="absolute inset-0 bg-red-500 origin-left"
                          initial={{ scaleX: 0 }}
                          animate={{ scaleX: 1 }}
                          transition={{ duration: 4.5, ease: 'linear' }}
                          key={activeStory}
                        />
                      )}
                      {idx < activeStory && (
                        <div className="absolute inset-0 bg-white/70" />
                      )}
                    </button>
                  ))}
                </div>
              </div>

              {/* Thumbnail strip */}
              {stories.length > 1 && (
                <div className="mt-4 flex gap-3 overflow-x-auto pb-1 scrollbar-hide">
                  {stories.map((story, idx) => (
                    <button
                      key={story._id}
                      onClick={() => { setActiveStory(idx); setSelectedStory(null); }}
                      className={`relative shrink-0 h-16 w-24 rounded-xl overflow-hidden border-2 transition-all duration-300 ${
                        idx === activeStory ? 'border-red-500 scale-105' : 'border-white/10 opacity-60 hover:opacity-90'
                      }`}
                    >
                      <img src={imageSrc(story.imageUrl)} alt={story.title} className="h-full w-full object-cover" />
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </section>

      {/* ── STORY LIGHTBOX (fullscreen, scrollable) ── */}
      <AnimatePresence>
        {lightboxStory && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="fixed inset-0 z-[100] overflow-y-auto overscroll-contain bg-black/95 backdrop-blur-sm"
            onClick={() => setLightboxStory(null)}
          >
            {/* Close button (fixed) */}
            <button
              onClick={() => setLightboxStory(null)}
              aria-label="Close"
              className="fixed top-4 right-4 z-[110] flex h-11 w-11 items-center justify-center rounded-full border border-white/20 bg-black/50 text-white backdrop-blur-md transition hover:bg-red-600/80"
            >
              <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>

            <div className="flex min-h-full items-start justify-center p-4 py-12 sm:py-16">
              <motion.div
                initial={{ opacity: 0, y: 24, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 16, scale: 0.98 }}
                transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                onClick={(e) => e.stopPropagation()}
                className="w-full max-w-4xl overflow-hidden rounded-2xl border border-red-900/40 bg-gray-950 shadow-2xl"
              >
                {/* Full image — shown in full, not cropped */}
                <img
                  src={imageSrc(lightboxStory.imageUrl)}
                  alt={lightboxStory.title}
                  className="w-full h-auto object-contain bg-black"
                />

                {/* Story text */}
                <div className="p-6 sm:p-10">
                  <p className="text-xs uppercase tracking-[0.25em] text-red-400 font-semibold mb-3">Community Story</p>
                  <h3 className="text-3xl sm:text-4xl font-black text-white leading-tight mb-5">
                    {lightboxStory.title}
                  </h3>
                  <p className="whitespace-pre-line text-base sm:text-lg leading-relaxed text-gray-300">
                    {lightboxStory.description}
                  </p>
                </div>
              </motion.div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── EVENTS SECTION ── */}
      <section id="events" className="relative py-10 sm:py-16 px-5 border-t border-stone-100 scroll-mt-20">
        <div className="max-w-7xl mx-auto">
          <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }} className="text-center mb-7">
            <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-balance">Upcoming Blood Drives</h2>
          </motion.div>

          {eventsLoading ? (
            <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
              {Array.from({ length: 3 }).map((_, i) => (
                <div key={i} className="h-96 rounded-2xl border border-red-600/20 bg-gray-900/20 animate-pulse" />
              ))}
            </div>
          ) : featuredEvents.length === 0 ? (
            <p className="text-center text-stone-600">Check back soon for new donation drives.</p>
          ) : (
            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
              {featuredEvents.map((event, index) => {
                const isExpanded = expandedEvent === event._id;
                return (
                  <motion.div
                    key={event._id}
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.08, duration: 0.5 }}
                    className={`group relative h-80 overflow-hidden rounded-2xl border cursor-pointer transition-all duration-300 ${
                      isExpanded
                        ? 'border-red-500/60 shadow-xl shadow-red-600/20'
                        : 'border-red-900/30 hover:border-red-600/40'
                    } bg-gray-950`}
                    onClick={() => toggleEvent(event._id)}
                    layout
                  >
                    <AnimatePresence mode="wait">
                      {isExpanded ? (
                        /* ── EXPANDED VIEW (compact description reveal) ── */
                        <motion.div
                          key="expanded"
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          exit={{ opacity: 0 }}
                          transition={{ duration: 0.3 }}
                          className="absolute inset-0"
                        >
                          {/* Blurred dimmed image backdrop */}
                          <img
                            src={imageSrc(event.imageUrl)}
                            alt={event.title}
                            className="absolute inset-0 h-full w-full object-cover scale-105 blur-[2px]"
                            onError={(e) => {
                              e.currentTarget.src = 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300"%3E%3Crect fill="%23222" width="400" height="300"/%3E%3C/svg%3E';
                            }}
                          />
                          <div className="absolute inset-0 bg-black/80" />

                          {/* Close button */}
                          <button
                            onClick={(e) => { e.stopPropagation(); setExpandedEvent(null); }}
                            className="absolute top-4 right-4 z-10 flex h-9 w-9 items-center justify-center rounded-full border border-white/20 bg-black/40 text-gray-300 hover:text-white hover:border-white/40 backdrop-blur-sm transition-all"
                            aria-label="Close"
                          >
                            <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                            </svg>
                          </button>

                          {/* Content */}
                          <div className="relative z-[1] flex h-full flex-col p-7">
                            <motion.p
                              initial={{ opacity: 0, y: 8 }}
                              animate={{ opacity: 1, y: 0 }}
                              transition={{ delay: 0.12, duration: 0.4 }}
                              className="text-[11px] uppercase tracking-[0.2em] text-red-400 font-semibold"
                            >
                              Blood Drive
                            </motion.p>
                            <motion.h3
                              initial={{ opacity: 0, y: 8 }}
                              animate={{ opacity: 1, y: 0 }}
                              transition={{ delay: 0.18, duration: 0.4 }}
                              className="mt-1.5 text-xl md:text-2xl font-black text-white leading-tight pr-10"
                            >
                              {event.title}
                            </motion.h3>

                            {/* gradient divider */}
                            <motion.div
                              initial={{ scaleX: 0 }}
                              animate={{ scaleX: 1 }}
                              transition={{ delay: 0.24, duration: 0.5, ease: 'easeOut' }}
                              className="mt-4 h-0.5 w-16 origin-left rounded-full bg-gradient-to-r from-red-600 to-red-400"
                            />

                            <motion.p
                              initial={{ opacity: 0, y: 10 }}
                              animate={{ opacity: 1, y: 0 }}
                              transition={{ delay: 0.3, duration: 0.45 }}
                              className="mt-4 flex-1 overflow-y-auto pr-1 text-sm md:text-[15px] leading-relaxed text-gray-200 scrollbar-hide"
                            >
                              {event.description}
                            </motion.p>

                            <motion.button
                              initial={{ opacity: 0 }}
                              animate={{ opacity: 1 }}
                              transition={{ delay: 0.4, duration: 0.4 }}
                              onClick={(e) => { e.stopPropagation(); setExpandedEvent(null); }}
                              className="mt-3 inline-flex items-center gap-1.5 self-start text-xs font-semibold text-white/60 hover:text-red-400 transition-colors"
                            >
                              <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 15l7-7 7 7" />
                              </svg>
                              Close
                            </motion.button>
                          </div>
                        </motion.div>
                      ) : (
                        /* ── COLLAPSED CARD ── */
                        <motion.div
                          key="collapsed"
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          exit={{ opacity: 0 }}
                          transition={{ duration: 0.2 }}
                          className="relative h-80"
                        >
                          {/* Full-bleed image */}
                          <img
                            src={imageSrc(event.imageUrl)}
                            alt={event.title}
                            className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-110"
                            onError={(e) => {
                              e.currentTarget.src = 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300"%3E%3Crect fill="%23222" width="400" height="300"/%3E%3C/svg%3E';
                            }}
                          />
                          {/* Gradient scrim */}
                          <div className="absolute inset-0 bg-gradient-to-t from-black via-black/55 to-black/10 transition-opacity duration-300 group-hover:from-black/95" />

                          {/* Date badge */}
                          <div className="absolute top-4 left-4 rounded-lg bg-red-600 px-3 py-1.5 text-xs font-bold text-white shadow-lg shadow-red-600/40">
                            {new Date(event.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                          </div>

                          {/* Expand hint */}
                          <div className="absolute top-4 right-4 flex h-9 w-9 items-center justify-center rounded-full bg-black/50 border border-white/20 text-white opacity-0 group-hover:opacity-100 transition-all duration-300 backdrop-blur-sm">
                            <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                            </svg>
                          </div>

                          {/* Bottom info — title, time, location */}
                          <div className="absolute bottom-0 left-0 right-0 p-6 transition-transform duration-300 group-hover:-translate-y-1">
                            <p className="mb-2 text-[11px] uppercase tracking-[0.2em] text-red-400 font-semibold">Blood Drive</p>
                            <h3 className="text-xl md:text-2xl font-black text-white leading-tight line-clamp-2 drop-shadow-lg">
                              {event.title}
                            </h3>

                            <div className="mt-4 flex flex-wrap gap-2">
                              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 border border-white/15 px-3 py-1.5 text-xs font-medium text-gray-100 backdrop-blur-sm">
                                <svg className="h-3.5 w-3.5 text-red-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                                </svg>
                                {event.time}
                              </span>
                              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 border border-white/15 px-3 py-1.5 text-xs font-medium text-gray-100 backdrop-blur-sm max-w-[60%]">
                                <svg className="h-3.5 w-3.5 text-red-400 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                                </svg>
                                <span className="truncate">{event.location}</span>
                              </span>
                            </div>

                            <p className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-white/70 group-hover:text-red-400 transition-colors">
                              <span className="h-1.5 w-1.5 rounded-full bg-red-500 animate-pulse" />
                              Click to view details
                            </p>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </motion.div>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* Team Section */}
      <section id="team" className="relative py-10 sm:py-16 px-5 border-t border-stone-100 scroll-mt-20">
        <div className="max-w-7xl mx-auto">
          <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }} className="text-center mb-7">
            <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-balance">Meet Our Team</h2>
          </motion.div>

          <TeamYearFilter buttons members={team} value={year} onChange={y => { setYear(y); setSelectedTeam(''); setMemberIndex(0); }} />
          {(!year || team.some(m => m.year === year)) && <div role="group" aria-label="Our Team" className="mb-6 flex gap-2 overflow-x-auto pb-2 justify-center-safe [scrollbar-width:none]">
            {['', ...categories].map(category => (
              <button key={category} aria-pressed={selectedTeam === category} onClick={() => { setSelectedTeam(category); setMemberIndex(0); }}
                className="shrink-0 rounded-full border border-stone-200 px-3 sm:px-5 min-h-11 text-xs sm:text-sm font-medium hover:border-rose-500 aria-pressed:bg-[#c91839] aria-pressed:border-[#c91839] aria-pressed:text-white">
                {category || 'All teams'}
              </button>
            ))}
          </div>}
          <p role="status" className="mb-5 text-center text-stone-600">
            {teamLoading ? 'Loading members…'
              : teamError ? 'Unable to load the team. Please refresh the page.'
              : visibleMembers.length ? ''
              : selectedTeam ? 'No members listed in this category.'
              : year ? `No team members have been assigned to ${year} yet.`
              : 'No members listed yet.'}
          </p>
          {mobileTeam && visibleMembers.length > 0 && (
            <div role="group" aria-label="Team member navigation" className="mx-auto mb-6 flex max-w-sm items-center justify-between gap-2 text-sm">
              <button type="button" disabled={currentMember === 0} onClick={() => setMemberIndex(currentMember - 1)}
                className="min-h-11 rounded-xl border border-rose-200 px-3 font-semibold text-rose-800 disabled:opacity-40">
                Previous
              </button>
              <span aria-live="polite" aria-atomic="true" className="tabular-nums">
                {currentMember + 1} of {visibleMembers.length}
              </span>
              <button type="button" disabled={currentMember + 1 === visibleMembers.length} onClick={() => setMemberIndex(currentMember + 1)}
                className="min-h-11 rounded-xl border border-rose-200 px-3 font-semibold text-rose-800 disabled:opacity-40">
                Next
              </button>
            </div>
          )}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10 md:gap-12">
            {displayedMembers.map((member, idx) => (
              <motion.div
                key={member._id}
                initial={mobileTeam ? false : { opacity: 0, y: 30, scale: 0.95 }}
                whileInView={{ opacity: 1, y: 0, scale: 1 }}
                viewport={{ once: true, margin: '-50px' }}
                transition={{ delay: idx * 0.12, duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
                className="group relative flex flex-col items-center text-center"
              >
                {/* Avatar with shiny spinning red border */}
                <div className="team-avatar-float">
                  <div className="team-avatar-ring">
                    <div className="team-avatar-inner">
                      {member.imageUrl ? (
                        <img src={imageSrc(member.imageUrl)} alt={member.name} />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-red-600/40 to-red-900/30 text-5xl font-black text-white/60">
                          {member.name?.charAt(0) ?? '?'}
                        </div>
                      )}
                      <span className="shimmer" />
                    </div>
                  </div>
                </div>

                {/* Name + title */}
                <h4 className="mt-7 text-2xl font-bold text-stone-900 transition-colors duration-300 group-hover:text-red-500">
                  {member.name}
                </h4>
                <p className="mt-2 inline-flex items-center gap-2 rounded-full border border-red-600/30 bg-red-600/10 px-4 py-1 text-xs font-bold uppercase tracking-widest text-red-700">
                  {member.title} {member.year}
                </p>

                {member.bio && (
                  <p className="mt-4 max-w-xs text-sm leading-relaxed text-stone-600">
                    {member.bio}
                  </p>
                )}
              </motion.div>
            ))}
          </div>
        </div>
      </section>

        <div className="mx-auto flex max-w-6xl flex-col sm:flex-row items-center justify-between gap-5 px-6 pb-14 text-center">
          <p dir="rtl" lang="ur" className="text-xl sm:text-2xl leading-loose">آپ کا عطیہ کردہ خون کسی کی زندگی کی نئی امید بن سکتا ہے۔</p>
          <Link href="/register" className="shrink-0 rounded-full bg-[#c91839] px-6 py-3 font-semibold text-white hover:bg-[#a5122e]">Register as Donor</Link>
        </div>
      </main>

      {/* Footer */}
      <footer className="relative z-10 border-t border-red-900/20 bg-[#211e27] text-stone-300 pt-16 pb-8 px-4">
        <div className="max-w-7xl mx-auto">

          {/* top grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10 mb-14">

            {/* brand column */}
            <div className="space-y-4">
              <Link href="/" className="inline-block">
                <BrandMark compact />
              </Link>
              <p className="text-gray-400 text-sm leading-relaxed">
                Connecting compassionate donors with patients in urgent need. Building a healthier QIMS community, one donation at a time.
              </p>
              <div role="group" aria-label="Social media" className="grid gap-2 sm:gap-3">
                {[
                  { label: 'Instagram', detail: '@qims_blood_donor', href: 'https://www.instagram.com/qims_blood_donor?igsh=N2FsNm80dm5uZ3Rq', Icon: Instagram },
                  { label: 'Facebook', detail: 'QIMS Blood Donor Society', href: facebook, Icon: Facebook },
                ].map(({ label, detail, href, Icon }) => (
                  <a key={label} href={href} target="_blank" rel="noopener noreferrer"
                    className="group flex items-center gap-3 rounded-xl border border-red-900/25 bg-red-600/5 px-3 py-2.5 text-gray-400 transition hover:border-red-600/60 hover:bg-red-600/15 hover:text-white sm:px-4">
                    <Icon aria-hidden="true" className="size-4 shrink-0 text-red-500 group-hover:text-red-400" />
                    <span className="min-w-0">
                      <span className="block text-xs font-bold leading-tight text-white">{label}</span>
                      <span className="block text-[11px]">{detail}</span>
                    </span>
                    <ExternalLink aria-hidden="true" className="ml-auto size-3 shrink-0 opacity-60 transition group-hover:opacity-100" />
                  </a>
                ))}
              </div>
            </div>

            {/* navigation column */}
            <div>
              <h4 className="text-white font-bold mb-5 text-sm uppercase tracking-widest">Navigate</h4>
              <ul className="space-y-3 text-sm">
                {[
                  { label: 'Mission', href: '#mission' },
                  { label: 'Our Team', href: '#team' },
                  { label: 'Events', href: '#events' },
                  { label: 'Community Stories', href: '#stories' },
                ].map(item => (
                  <li key={item.label}>
                    <a href={item.href}
                      className="group flex items-center gap-2 text-gray-400 transition hover:text-red-400">
                      <span className="h-px w-4 bg-red-900/40 transition-all group-hover:w-6 group-hover:bg-red-500" />
                      {item.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            {/* get involved column */}
            <div>
              <h4 className="text-white font-bold mb-5 text-sm uppercase tracking-widest">Get Involved</h4>
              <ul className="space-y-3 text-sm">
                {[
                  { label: 'Donate Blood', href: '/register' },
                  { label: 'Request Blood', href: '/request' },
                  { label: 'Volunteer', href: '/volunteer' },
                ].map(item => (
                  <li key={item.label}>
                    <Link href={item.href}
                      className="group flex items-center gap-2 text-gray-400 transition hover:text-red-400">
                      <span className="h-px w-4 bg-red-900/40 transition-all group-hover:w-6 group-hover:bg-red-500" />
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            {/* contact column */}
            <div>
              <h4 className="text-white font-bold mb-5 text-sm uppercase tracking-widest">Contact</h4>
              <ul className="space-y-4 text-sm text-gray-400">
                <li className="flex items-start gap-3">
                  <span className="mt-0.5 shrink-0 text-red-500">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-4 w-4"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0118 0z"/><circle cx="12" cy="10" r="3"/></svg>
                  </span>
                  <span>Pathology Department, QIMS, Quetta Cantt</span>
                </li>
                <li className="flex items-center gap-3">
                  <span className="shrink-0 text-red-500">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-4 w-4"><path d="M22 16.92v3a2 2 0 01-2.18 2 19.79 19.79 0 01-8.63-3.07A19.5 19.5 0 013.07 9.8a19.79 19.79 0 01-3.07-8.68A2 2 0 012 .99h3a2 2 0 012 1.72c.127.96.361 1.903.7 2.81a2 2 0 01-.45 2.11L6.91 8.37a16 16 0 006.72 6.72l1.74-1.74a2 2 0 012.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0122 16.92z"/></svg>
                  </span>
                  <a href="tel:+923308155712" className="hover:text-red-400 transition">+92-330-8155712</a>
                </li>
                <li className="flex items-center gap-3">
                  <span className="shrink-0 text-red-500">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-4 w-4"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/><polyline points="22,6 12,13 2,6"/></svg>
                  </span>
                  <a href="mailto:qimsblooddonorsociety@gmail.com" className="break-all hover:text-red-400 transition">qimsblooddonorsociety@gmail.com</a>
                </li>
              </ul>
            </div>
          </div>

          {/* bottom bar */}
          <div className="border-t border-red-900/20 pt-8 text-center text-gray-500 text-xs">
            <p>&copy; 2026 QBDS — QIMS Blood Donors Society. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
