'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { PublicForm, FormFields, SubmitAction } from '@/components/PublicForm';
import { API_BASE } from '@/lib/api';

const SKILLS = [
  'Event Management',
  'Social Media',
  'Public Speaking',
  'Medical Support',
  'Fundraising',
  'Other',
];

export default function VolunteerPage() {
  const router = useRouter();

  const [form, setForm] = useState({
    fullName: '',
    email: '',
    phone: '',
    city: '',
    gender: '',
    age: '',
    occupation: '',
    skills: [] as string[],
    previousExperience: '' as '' | 'yes' | 'no',
    organizationName: '',
    consent: false,
  });

  const [loading, setLoading] = useState(false);
  const [error, setError]     = useState('');
  const [success, setSuccess] = useState(false);

  const handle = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value, type } = e.target;
    const checked = type === 'checkbox' ? (e.target as HTMLInputElement).checked : undefined;
    setForm(f => ({ ...f, [name]: type === 'checkbox' ? checked : value }));
  };

  const toggleSkill = (skill: string) =>
    setForm(f => ({
      ...f,
      skills: f.skills.includes(skill) ? f.skills.filter(s => s !== skill) : [...f.skills, skill],
    }));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!form.gender)                   { setError('Please select your gender.'); return; }
    if (form.skills.length === 0)       { setError('Please select at least one skill.'); return; }
    if (!form.previousExperience)       { setError('Please answer the volunteering experience question.'); return; }
    if (!form.consent)                  { setError('You must agree to the consent terms.'); return; }
    const ageNum = Number(form.age);
    if (isNaN(ageNum) || ageNum < 16)   { setError('Age must be 16 or above.'); return; }

    setLoading(true);
    try {
      const res = await fetch(`${API_BASE}/api/public/volunteers`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...form,
          age: ageNum,
          previousExperience: form.previousExperience === 'yes',
          consent: form.consent,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Submission failed.');
      setSuccess(true);
      setTimeout(() => router.push('/'), 3000);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const inputCls = "w-full";
  const labelCls = "block text-sm font-semibold text-stone-800 mb-1.5";
  const sectionHdg = "form-heading mb-4";

  if (success) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center px-4">
        <div className="text-center space-y-5 max-w-sm">
          <div className="mx-auto h-20 w-20 rounded-full bg-green-500/15 border border-green-500/30 flex items-center justify-center text-4xl">🎉</div>
          <h2 className="text-3xl font-bold text-stone-900">Application Submitted!</h2>
          <p className="text-stone-600 leading-relaxed">
            Thank you for volunteering with QBDS. Our team will review your application and reach out soon.
          </p>
          <p className="text-xs text-gray-600">Redirecting you home in a moment…</p>
        </div>
      </div>
    );
  }

  return (
    <PublicForm title="Volunteer registration" description="Tell us about your skills and experience so we can match you with a team.">
      <form method="post" onSubmit={handleSubmit}>
        <FormFields disabled={loading}>


            {/* ── Personal Information ── */}
            <div>
              <p className={sectionHdg}>Personal Information</p>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="md:col-span-2">
                  <label htmlFor="fullName" className={labelCls}>Full Name <span className="text-red-500">*</span></label>
                  <input id="fullName" name="fullName" value={form.fullName} onChange={handle} required
                    placeholder="e.g. Ahmed Khan" className={inputCls} />
                </div>
                <div>
                  <label htmlFor="email" className={labelCls}>Email Address <span className="text-red-500">*</span></label>
                  <input id="email" name="email" type="email" value={form.email} onChange={handle} required
                    placeholder="you@example.com" className={inputCls} />
                </div>
                <div>
                  <label htmlFor="phone" className={labelCls}>Phone Number <span className="text-red-500">*</span></label>
                  <input id="phone" name="phone" value={form.phone} onChange={handle} required
                    placeholder="03001234567" className={inputCls} />
                </div>
                <div>
                  <label htmlFor="city" className={labelCls}>City <span className="text-red-500">*</span></label>
                  <input id="city" name="city" value={form.city} onChange={handle} required
                    placeholder="Quetta" className={inputCls} />
                </div>
                <div>
                  <label className={labelCls}>Gender <span className="text-red-500">*</span></label>
                  <div className="grid grid-cols-2 gap-2">
                    {['Male', 'Female', 'Other', 'Prefer not to say'].map(g => (
                      <button key={g} type="button"
                        onClick={() => setForm(f => ({ ...f, gender: g }))}
                        className={`rounded-xl border py-2.5 text-sm font-semibold transition-all ${
                          form.gender === g
                            ? 'border-red-500 bg-rose-50 text-primary ring-1 ring-red-500/40'
                            : 'border-red-600/20 bg-white text-stone-600 hover:border-red-600/40'
                        }`}>
                        {g}
                      </button>
                    ))}
                  </div>
                </div>
                <div>
                  <label htmlFor="age" className={labelCls}>Age <span className="text-red-500">*</span></label>
                  <input id="age" name="age" type="number" min={16} max={80} value={form.age} onChange={handle} required
                    placeholder="e.g. 22" className={inputCls} />
                </div>
                <div>
                  <label htmlFor="occupation" className={labelCls}>Occupation <span className="text-red-500">*</span></label>
                  <input id="occupation" name="occupation" value={form.occupation} onChange={handle} required
                    placeholder="e.g. Medical Student, Teacher…" className={inputCls} />
                </div>
              </div>
            </div>

            {/* ── Skills ── */}
            <div>
              <p className={sectionHdg}>Skills <span className="text-red-500">*</span></p>
              <div className="grid grid-cols-1 min-[400px]:grid-cols-2 sm:grid-cols-3 gap-3">
                {SKILLS.map(skill => {
                  const active = form.skills.includes(skill);
                  return (
                    <button key={skill} type="button" onClick={() => toggleSkill(skill)}
                      className={`flex items-center justify-between rounded-xl border px-4 py-3 text-left transition-all ${
                        active
                          ? 'border-red-500 bg-rose-50 ring-1 ring-red-500/30'
                          : 'border-red-600/20 bg-white hover:border-red-600/35 hover:bg-red-600/8'
                      }`}>
                      <span className={`text-sm font-semibold ${active ? 'text-primary' : 'text-stone-700'}`}>{skill}</span>
                      <span className={`h-4 w-4 shrink-0 rounded-full border-2 transition ${active ? 'border-red-500 bg-red-500' : 'border-gray-600'}`} />
                    </button>
                  );
                })}
              </div>
            </div>

            {/* ── Experience ── */}
            <div>
              <p className={sectionHdg}>Volunteering Experience</p>
              <label className={labelCls}>Previous Volunteering Experience? <span className="text-red-500">*</span></label>
              <div className="grid grid-cols-2 gap-3 mb-4">
                {[{ val: 'yes', label: '✅ Yes' }, { val: 'no', label: '❌ No' }].map(opt => (
                  <button key={opt.val} type="button"
                    onClick={() => setForm(f => ({ ...f, previousExperience: opt.val as 'yes' | 'no', organizationName: opt.val === 'no' ? '' : f.organizationName }))}
                    className={`rounded-xl border py-3 text-sm font-semibold transition-all ${
                      form.previousExperience === opt.val
                        ? 'border-red-500 bg-rose-50 text-primary ring-1 ring-red-500/40'
                        : 'border-red-600/20 bg-white text-stone-700 hover:border-red-600/40'
                    }`}>
                    {opt.label}
                  </button>
                ))}
              </div>

              {form.previousExperience === 'yes' && (
                <div className="animate-in fade-in slide-in-from-top-2 duration-200">
                  <label htmlFor="organizationName" className={labelCls}>Organization Name</label>
                  <input id="organizationName" name="organizationName" value={form.organizationName} onChange={handle}
                    placeholder="e.g. Red Crescent, EDHI Foundation…" className={inputCls} />
                </div>
              )}
            </div>

            {/* ── Consent ── */}
            <div className="rounded-xl border border-red-600/20 bg-red-600/5 p-4">
              <label className="flex items-start gap-3 cursor-pointer select-none">
                <div className="relative mt-0.5 shrink-0">
                  <input type="checkbox" name="consent" checked={form.consent}
                    onChange={handle}
                    className="sr-only peer" />
                  <div className={`h-5 w-5 rounded border-2 transition-all flex items-center justify-center ${form.consent ? 'border-red-500 bg-red-500' : 'border-gray-600 bg-transparent'}`}>
                    {form.consent && (
                      <svg className="h-3 w-3 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                      </svg>
                    )}
                  </div>
                </div>
                <span className="text-sm text-stone-700 leading-relaxed">
                  <span className="text-primary font-semibold">*</span> I agree to volunteer for blood donation campaigns and allow my information to be used for volunteer management purposes by QIMS Blood Donors Society.
                </span>
              </label>
            </div>

          <SubmitAction label="Submit Application" loading={loading} error={error} />
        </FormFields>
      </form>
    </PublicForm>
  );
}
