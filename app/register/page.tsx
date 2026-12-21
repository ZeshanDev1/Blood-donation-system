'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { PublicForm, FormFields, BloodPicker, SubmitAction } from '@/components/PublicForm';
import { API_BASE } from '@/lib/api';

export default function RegisterPage() {
  const router = useRouter();
  const [formData, setFormData] = useState({
    fullName: '',
    qimsId: '',
    phone: '',
    email: '',
    gender: '',
    age: '',
    department: '', donorType: '', year: '', source: '',
    bloodGroup: '',
    city: '',
    area: '',
    lastDonationDate: '',
  });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleBloodSelect = (g: string) => setFormData(prev => ({ ...prev, bloodGroup: g }));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!formData.bloodGroup) {
      setError('Please select a blood group.');
      return;
    }
    const ageNumber = Number(formData.age);
    if (Number.isNaN(ageNumber) || ageNumber < 18) {
      setError('Age must be 18 or above');
      return;
    }

    setLoading(true);

    try {
      const response = await fetch(`${API_BASE}/api/public/donors`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fullName: formData.fullName,
          qimsId: formData.qimsId || undefined,
          phone: formData.phone,
          email: formData.email || undefined,
          gender: formData.gender,
          age: ageNumber,
          donorType: formData.donorType, year: formData.year.trim(), source: formData.source,
          department: formData.department || undefined,
          bloodGroup: formData.bloodGroup,
          city: formData.city,
          area: formData.area,
          lastDonationDate: formData.lastDonationDate || undefined,
        })
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || 'Registration failed');
      }

      setSuccess('Donor registration submitted successfully.');
      setFormData({
        fullName: '',
        qimsId: '',
        phone: '',
        email: '',
        gender: '',
        age: '',
        department: '', donorType: '', year: '', source: '',
        bloodGroup: '',
        city: '',
        area: '',
        lastDonationDate: '',
      });
      // redirect to home after briefly showing the success message
      setTimeout(() => router.push('/'), 1500);
    } catch (err: any) {
      setError(err.message || 'Registration failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const field = (name: keyof typeof formData) => ({ name, value: formData[name], onChange: handleChange });

  return (
    <PublicForm title="Register as Donor" description="Join the donor directory so the society can contact you when someone needs your blood group.">
      <form method="post" onSubmit={handleSubmit}>
        <FormFields disabled={loading || !!success}>
          <h2 className="form-heading">Personal details</h2>
          <div className="form-grid">
            <label>Full Name<input {...field('fullName')} required autoComplete="name" placeholder="Your full name" /></label>
            <label>QIMS ID (optional)<input {...field('qimsId')} placeholder="QIMS-2022-087" /></label>
            <label>Email<input {...field('email')} type="email" required autoComplete="email" placeholder="you@example.com" /></label>
            <label>Phone Number<input {...field('phone')} required type="tel" autoComplete="tel" placeholder="03001234567" /></label>
            <label>City<input {...field('city')} required placeholder="Quetta" /></label>
            <label>Area<input {...field('area')} required placeholder="Neighbourhood" /></label>
            <label>Gender<select {...field('gender')} required>
              <option value="">Select gender</option>
              <option value="male">Male</option><option value="female">Female</option><option value="other">Other</option>
            </select></label>
            <label>Age<input {...field('age')} type="number" min="18" required placeholder="Age in years" /></label>
          </div>
          <h2 className="form-heading border-t pt-6">Donor details</h2>
          <div className="form-grid">
            <label>Source<select {...field('source')} required>
              <option value="">Select source</option><option>QIMS</option><option>External</option>
            </select></label>
            <label>Type<select {...field('donorType')} required>
              <option value="">Select type</option><option>Hostellite</option><option>Day Scholar</option>
            </select></label>
            <label>Department (optional)<select {...field('department')}>
              <option value="">Select department</option><option>MBBS</option><option>BDS</option>
              <option>Nursing</option><option>Faculty/Staff</option><option>Other</option>
            </select></label>
            <label>Year<input {...field('year')} required maxLength={32} placeholder="e.g. 2nd year or N/A" /></label>
          </div>
          <BloodPicker label="Blood Group" value={formData.bloodGroup} onChange={handleBloodSelect} />
          <label className="block">Last Donation Date (optional)<input type="date" {...field('lastDonationDate')} /></label>
          <SubmitAction label="Register as Donor" loading={loading} error={error} success={success} />
        </FormFields>
      </form>
    </PublicForm>
  );
}
