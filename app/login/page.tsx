'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAdminAuth } from '@/lib/adminAuthContext';
import { PublicForm, FormFields, SubmitAction } from '@/components/PublicForm';
import { Eye, EyeOff } from 'lucide-react';

export default function LoginPage() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [visible, setVisible] = useState(false);
  const [loading, setLoading] = useState(false);
  const { login } = useAdminAuth();
  const router = useRouter();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const account = await login(username, password);
      router.push(account.owner ? '/admin/overview' : account.permissions.length ? '/admin/' + account.permissions[0] : '/admin');
    } catch (err: any) {
      setError(err.message || 'Login failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <PublicForm compact title="Staff portal" description="Sign in with your society account. You can register as a donor or request blood without signing in.">
      <form method="post" onSubmit={handleSubmit}>
        <FormFields disabled={loading}>
          <h2 className="text-2xl font-bold tracking-tight">Sign in</h2>
          <label className="block">Username
            <input id="username" autoComplete="username" placeholder="admin" required value={username} onChange={e => setUsername(e.target.value)} />
          </label>
          <div>
            <label htmlFor="password">Password</label>
            <div className="relative mt-2">
              <input id="password" style={{ paddingRight: '3rem' }} type={visible ? 'text' : 'password'} autoComplete="current-password"
                placeholder="Enter your password" required value={password} onChange={e => setPassword(e.target.value)} />
              <button type="button" className="absolute inset-y-0 right-0 grid w-12 place-items-center text-stone-500 hover:text-primary"
                aria-label={visible ? 'Hide password' : 'Show password'} onClick={() => setVisible(!visible)}>
                {visible ? <EyeOff size={19} /> : <Eye size={19} />}
              </button>
            </div>
          </div>
          <SubmitAction label="Sign In" loading={loading} error={error} />
        </FormFields>
      </form>
    </PublicForm>
  );
}
