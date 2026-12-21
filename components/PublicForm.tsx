'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useEffect, useState, type ReactNode } from 'react';
import { ArrowLeft, ArrowRight, HeartPulse } from 'lucide-react';

export function SocietyLogo() {
  return <Link href="/" aria-label="QBDS home" className="inline-flex items-center gap-2 text-xl font-extrabold tracking-tight text-[#211e27] sm:text-2xl">
    <Image src="/logo.PNG" alt="" priority width={52} height={52} className="size-11 sm:size-13 object-contain" />
    QBDS
  </Link>;
}

export function PublicForm({ title, description, children, compact = false }: {
  title: string; description: string; children: ReactNode; compact?: boolean;
}) {
  return <div className="min-h-dvh bg-[#fcf9f8] text-[#211e27]">
    <header className="border-b border-stone-200/70 bg-white">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 sm:px-10 h-17 lg:h-21">
        <SocietyLogo />
        <Link href="/" className="flex items-center gap-2 min-h-11 text-sm font-semibold text-primary hover:underline">
          <ArrowLeft size={16} /> Back to home
        </Link>
      </div>
    </header>
    <main className={'mx-auto grid items-start gap-6 px-4 py-7 sm:px-8 sm:py-12 lg:gap-16 lg:py-16 ' +
      (compact ? 'max-w-5xl lg:grid-cols-2 lg:items-center' : 'max-w-[1200px] lg:grid-cols-[.83fr_1.6fr]')}>
      <div className="lg:sticky lg:top-10">
        <div className="flex items-center gap-2 text-primary uppercase text-[11px] tracking-[.14em] font-bold">
          <HeartPulse size={19} /> QIMS Blood Donors Society
        </div>
        <h1 className="mt-3 mb-3 text-[clamp(1.85rem,6vw,2.6rem)] lg:text-5xl font-extrabold tracking-[-.045em] leading-[1.08] text-balance">{title}</h1>
        <p className="max-w-md text-sm sm:text-base leading-relaxed text-stone-600">{description}</p>
        <div className="relative hidden lg:block mt-9 aspect-[1.65] max-w-sm">
          <div className="absolute inset-0 translate-x-2 -translate-y-2 rounded-[110px_24px_110px_24px] border border-rose-200" />
          <Image src="/qims-campus.jpeg" fill sizes="390px" className="rounded-[110px_24px_110px_24px] object-cover" alt="QIMS campus in Quetta" />
        </div>
      </div>
      <div className="public-form min-w-0 rounded-3xl bg-white border border-stone-200/80 p-4 sm:p-8 shadow-[0_10px_40px_#51272b08]">
        {children}
      </div>
    </main>
  </div>;
}

export function FormFields({ children, disabled }: { children: ReactNode; disabled: boolean }) {
  const [ready, setReady] = useState(false);
  useEffect(() => setReady(true), []);
  return <fieldset disabled={!ready || disabled} className="min-w-0 space-y-6">{children}</fieldset>;
}

export function BloodPicker({ value, onChange, label }: {
  value: string; onChange: (group: string) => void; label: string;
}) {
  return <fieldset className="min-w-0">
    <legend className="mb-2 text-sm font-semibold">{label}</legend>
    <div className="grid grid-cols-4 sm:grid-cols-8 gap-2">
      {['O+', 'O-', 'A+', 'A-', 'B+', 'B-', 'AB+', 'AB-'].map(group =>
        <button key={group} type="button" aria-pressed={value === group} onClick={() => onChange(group)}
          className="rounded-xl min-h-11 border border-stone-200 text-sm font-semibold hover:border-primary aria-pressed:bg-primary aria-pressed:text-white aria-pressed:border-primary">
          {group}
        </button>)}
    </div>
  </fieldset>;
}

export function SubmitAction({ label, loading, error, success }: {
  label: string; loading: boolean; error: string; success?: string;
}) {
  return <div className="space-y-3">
    {error && <p role="alert" className="rounded-xl bg-rose-50 text-rose-800 p-3 text-sm">{error}</p>}
    {success && <p role="status" className="rounded-xl bg-emerald-50 text-emerald-900 p-3 text-sm">{success}</p>}
    <button type="submit" disabled={loading || !!success} className="w-full min-h-12 bg-primary text-white rounded-full flex items-center justify-center gap-3 font-semibold hover:bg-[#a5122e] disabled:opacity-60">
      {loading ? 'Please wait…' : label} <ArrowRight size={18} />
    </button>
  </div>;
}
