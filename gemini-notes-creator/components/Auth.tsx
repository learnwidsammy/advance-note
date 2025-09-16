import React, { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { GoogleIcon, GithubIcon, FacebookIcon } from './Icons';

type AuthView = 'signin' | 'signup';

const Auth: React.FC = () => {
    const [view, setView] = useState<AuthView>('signin');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [phone, setPhone] = useState('');
    const [loading, setLoading] = useState(false);
    const { login, socialLogin, signup } = useAuth();
    const [isDarkMode, setIsDarkMode] = useState(() => document.documentElement.classList.contains('dark'));

    React.useEffect(() => {
        const observer = new MutationObserver(() => {
            setIsDarkMode(document.documentElement.classList.contains('dark'));
        });
        observer.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
        return () => observer.disconnect();
    }, []);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        try {
            if (view === 'signin') {
                await login(email, password);
            } else {
                await signup(email, password, phone);
            }
        } catch (error) {
            console.error("Auth error:", error);
            // You can add user-facing error handling here
        } finally {
            setLoading(false);
        }
    };
    
    const handleSocialLogin = async (provider: 'google' | 'github' | 'facebook') => {
        setLoading(true);
        try {
            await socialLogin(provider);
        } catch (error) {
            console.error("Social login error:", error);
        } finally {
            setLoading(false);
        }
    }

    const SocialButton: React.FC<{ provider: 'google' | 'github' | 'facebook', children: React.ReactNode }> = ({ provider, children }) => (
        <button
          type="button"
          onClick={() => handleSocialLogin(provider)}
          className="flex-1 flex items-center justify-center p-3 border border-gray-300 dark:border-gray-600 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
        >
          {children}
        </button>
      );

    return (
        <div className="min-h-screen flex flex-col items-center justify-center bg-gray-50 dark:bg-gray-900 p-4">
            <div className="w-full max-w-md">
                <div className="flex items-center justify-center mb-8">
                    <div className="p-3 bg-indigo-600 rounded-lg">
                        <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"></path></svg>
                    </div>
                    <h1 className="text-3xl font-bold text-gray-800 dark:text-gray-100 ml-4">Gemini Notes</h1>
                </div>

                <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-8">
                    <div className="mb-6">
                        <div className="flex border-b border-gray-200 dark:border-gray-700">
                            <button onClick={() => setView('signin')} className={`flex-1 py-3 text-sm font-semibold transition-colors ${view === 'signin' ? 'text-indigo-600 dark:text-indigo-400 border-b-2 border-indigo-600' : 'text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200'}`}>
                                Sign In
                            </button>
                            <button onClick={() => setView('signup')} className={`flex-1 py-3 text-sm font-semibold transition-colors ${view === 'signup' ? 'text-indigo-600 dark:text-indigo-400 border-b-2 border-indigo-600' : 'text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200'}`}>
                                Sign Up
                            </button>
                        </div>
                    </div>

                    <form onSubmit={handleSubmit} className="space-y-6">
                         <div>
                            <label className="text-sm font-medium text-gray-700 dark:text-gray-300" htmlFor="email">Email</label>
                            <input
                                id="email"
                                type="email"
                                value={email}
                                onChange={e => setEmail(e.target.value)}
                                required
                                className="mt-1 w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 dark:bg-gray-700 dark:border-gray-600"
                                placeholder="you@example.com"
                            />
                        </div>

                        {view === 'signup' && (
                             <div>
                                <label className="text-sm font-medium text-gray-700 dark:text-gray-300" htmlFor="phone">Phone Number (Optional)</label>
                                <input
                                    id="phone"
                                    type="tel"
                                    value={phone}
                                    onChange={e => setPhone(e.target.value)}
                                    className="mt-1 w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 dark:bg-gray-700 dark:border-gray-600"
                                    placeholder="+1 (555) 123-4567"
                                />
                            </div>
                        )}
                       
                        <div>
                            <label className="text-sm font-medium text-gray-700 dark:text-gray-300" htmlFor="password">Password</label>
                            <input
                                id="password"
                                type="password"
                                value={password}
                                onChange={e => setPassword(e.target.value)}
                                required
                                className="mt-1 w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 dark:bg-gray-700 dark:border-gray-600"
                                placeholder="••••••••"
                            />
                        </div>
                        
                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full py-3 px-4 font-semibold text-white bg-indigo-600 rounded-lg hover:bg-indigo-700 transition-colors shadow-sm disabled:bg-indigo-400 disabled:cursor-not-allowed"
                        >
                            {loading ? 'Processing...' : (view === 'signin' ? 'Sign In' : 'Create Account')}
                        </button>

                         <div className="flex items-center my-6">
                            <hr className="flex-grow border-gray-300 dark:border-gray-600" />
                            <span className="mx-4 text-sm text-gray-500 dark:text-gray-400">OR</span>
                            <hr className="flex-grow border-gray-300 dark:border-gray-600" />
                        </div>
                        
                        <div className="flex gap-4">
                            <SocialButton provider="google"><GoogleIcon className="w-5 h-5 fill-current text-gray-700 dark:text-gray-200" /></SocialButton>
                            <SocialButton provider="github"><GithubIcon className="w-5 h-5 fill-current text-gray-700 dark:text-gray-200" /></SocialButton>
                            <SocialButton provider="facebook"><FacebookIcon className="w-5 h-5 fill-current text-gray-700 dark:text-gray-200" /></SocialButton>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
};

export default Auth;
