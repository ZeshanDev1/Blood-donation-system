'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { PublicForm, FormFields, BloodPicker, SubmitAction } from '@/components/PublicForm';
import { API_BASE } from '@/lib/api';

export default function BloodRequestForm() {
  const router = useRouter();
  const [formData, setFormData] = useState({
    recipientName: '',
    qimsId: '',
    age: '',
    gender: '',
    department: '',
    contactNumber: '',
    bloodGroup: '',
    unitsRequired: '',
    city: '',
    hospitalName: '',
    wardNumber: '',
    hospitalUnit: '',
    disease: '',
    transportAvailability: '',
    urgency: 'medium',
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleBloodSelect = (g: string) => setFormData(prev => ({ ...prev, bloodGroup: g }));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSuccess('');

    if (!formData.bloodGroup) {
      setError('Please select a blood group.');
      setLoading(false);
      return;
    }

    try {
      const response = await fetch(`${API_BASE}/api/public/requests`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          recipientName: formData.recipientName,
          qimsId: formData.qimsId || undefined,
          age: formData.age || undefined,
          gender: formData.gender || undefined,
          department: formData.department || undefined,
          contactNumber: formData.contactNumber,
          bloodGroup: formData.bloodGroup,
          unitsRequired: formData.unitsRequired,
          city: formData.city,
          hospitalName: formData.hospitalName,
          wardNumber: formData.wardNumber || undefined,
          hospitalUnit: formData.hospitalUnit || undefined,
          disease: formData.disease || undefined,
          transportAvailability: formData.transportAvailability || undefined,
          urgency: formData.urgency,
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || 'Failed to create request');
      }

      setSuccess('Blood request submitted successfully.');
      setFormData({
        recipientName: '',
        qimsId: '',
        age: '',
        gender: '',
        department: '',
        contactNumber: '',
        bloodGroup: '',
        unitsRequired: '',
        city: '',
        hospitalName: '',
        wardNumber: '',
        hospitalUnit: '',
        disease: '',
        transportAvailability: '',
        urgency: 'medium',
      });
      setTimeout(() => router.push('/'), 1500);
    } catch (err: any) {
      setError(err.message || 'Error creating request');
    } finally {
      setLoading(false);
    }
  };

  const field = (name: keyof typeof formData) => ({ name, value: formData[name], onChange: handleChange });

  return (
    <PublicForm title="Request Blood" description="Enter the recipient’s details and a phone number our team can use to coordinate the request.">
      <form method="post" onSubmit={handleSubmit}>
        <FormFields disabled={loading || !!success}>
          <h2 className="form-heading">Recipient details</h2>
          <div className="form-grid">
            <label>Recipient Name<input {...field('recipientName')} required placeholder="Full name" /></label>
            <label>QIMS ID (optional)<input {...field('qimsId')} placeholder="QIMS-2022-087" /></label>
            <label>Contact Number<input {...field('contactNumber')} type="tel" required placeholder="03001234567" /></label>
            <label>City<input {...field('city')} required placeholder="Quetta" /></label>
            <label>Gender (optional)<select {...field('gender')}>
              <option value="">Select gender</option>
              <option value="male">Male</option><option value="female">Female</option><option value="other">Other</option>
            </select></label>
            <label>Age (optional)<input {...field('age')} type="number" min="0" placeholder="Age in years" /></label>
            <label className="sm:col-span-2">Department / Year (optional)<select {...field('department')}>
              <option value="">Select department or year</option>
              {['MBBS 1st Year', 'MBBS 2nd Year', 'MBBS 3rd Year', 'MBBS 4th Year', 'MBBS 5th Year', 'BDS', 'Nursing', 'Faculty/Staff', 'Other'].map(d => <option key={d}>{d}</option>)}
            </select></label>
          </div>
          <h2 className="form-heading border-t pt-6">Blood requirements</h2>
          <BloodPicker label="Blood Group Needed" value={formData.bloodGroup} onChange={handleBloodSelect} />
          <div className="form-grid">
            <label>Units Required<input {...field('unitsRequired')} type="number" min="1" max="10" step="1" required placeholder="e.g. 2" /></label>
            <label>Urgency<select {...field('urgency')}>
              <option value="low">Low</option><option value="medium">Medium</option><option value="high">High</option>
            </select></label>
          </div>
          <h2 className="form-heading border-t pt-6">Hospital and transport</h2>
          <div className="form-grid">
            <label>Hospital Name<input {...field('hospitalName')} required /></label>
            <label>Ward Number (optional)<input {...field('wardNumber')} /></label>
            <label>Hospital Unit (optional)<input {...field('hospitalUnit')} /></label>
            <label>Disease (optional)<input {...field('disease')} /></label>
            <label>Transport Availability<select {...field('transportAvailability')} required><option value="">Select availability</option><option value="available">Available</option><option value="not_available">Not available</option></select></label>
            </div>
          <SubmitAction label="Request Blood" loading={loading} error={error} success={success} />
        </FormFields>
      </form>
    </PublicForm>
  );
}
