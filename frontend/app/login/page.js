'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { login } from '@/lib/api';

export default function LoginPage() {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const router = useRouter();

    const handleLogin = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');

        try {
            const result = await login(email, password);
            if (result.success) {
                // Simpan token
                localStorage.setItem('token', result.token);
                // Redirect ke admin
                router.push('/admin');
            } else {
                setError(result.message || 'Login failed, please check your credentials.');
            }
        } catch (err) {
            console.error(err);
            setError('Something went wrong. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <main className="min-h-screen bg-[#0a0a0a] flex items-center justify-center font-mono p-4">
            <div className="bg-[#111] p-8 border border-gray-800 w-full max-w-md relative overflow-hidden">
                <div className="absolute top-0 left-0 w-full h-1 bg-yellow-600"></div>

                <h1 className="text-3xl font-black text-white uppercase tracking-tighter mb-2 text-center">
                    <span className="text-yellow-600">///</span> SECURE LOGIN
                </h1>
                <p className="text-gray-500 text-center text-xs uppercase tracking-widest mb-8">
                    AUTHORIZED PERSONNEL ONLY
                </p>

                {error && (
                    <div className="bg-red-900/20 border border-red-800 text-red-500 p-4 mb-6 text-sm uppercase font-bold text-center animate-pulse">
                        ⚠️ {error}
                    </div>
                )}

                <form onSubmit={handleLogin} className="space-y-6">
                    <div>
                        <label className="block text-xs text-gray-500 mb-2 uppercase tracking-widest">
                            PERSONNEL ID (EMAIL)
                        </label>
                        <input
                            type="email"
                            required
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            className="w-full bg-black border border-gray-700 p-4 text-white focus:border-yellow-500 focus:outline-none transition-colors text-lg"
                            placeholder="admin@bandara.com"
                        />
                    </div>

                    <div>
                        <label className="block text-xs text-gray-500 mb-2 uppercase tracking-widest">
                            ACCESS CODE (PASSWORD)
                        </label>
                        <input
                            type="password"
                            required
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            className="w-full bg-black border border-gray-700 p-4 text-white focus:border-yellow-500 focus:outline-none transition-colors text-lg"
                            placeholder="••••••••"
                        />
                    </div>

                    <button
                        type="submit"
                        disabled={loading}
                        className="w-full bg-yellow-600 hover:bg-yellow-500 text-black font-bold py-4 uppercase tracking-widest transition-all disabled:opacity-50 disabled:cursor-not-allowed mt-4"
                    >
                        {loading ? 'AUTHENTICATING...' : 'ACCESS DASHBOARD >>'}
                    </button>
                </form>

                <div className="mt-8 text-center">
                    <p className="text-[10px] text-gray-700 uppercase tracking-widest">
                        UNAUTHORIZED ACCESS IS STRICTLY PROHIBITED
                        <br />
                        SYSTEM ID: BND-SYS-2026
                    </p>
                </div>
            </div>
        </main>
    );
}
