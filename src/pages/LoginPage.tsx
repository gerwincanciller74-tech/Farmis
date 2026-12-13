import React, { useState } from 'react';
import {
  Wheat,
  ShieldCheck,
  CheckCircle2,
  AlertCircle,
  UserPlus,
  LogIn,
  ArrowRight,
  Languages,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';

export const LoginPage: React.FC = () => {
  const { login, register } = useAuth();
  const { language, setLanguage, t } = useLanguage();
  const [mode, setMode] = useState<'login' | 'register'>('login');

  // Login form state
  const [username, setUsername] = useState('juanfarmer');
  const [password, setPassword] = useState('farmer123');

  // Register form state
  const [regUsername, setRegUsername] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [regFullName, setRegFullName] = useState('');
  const [regPhone, setRegPhone] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regAddress, setRegAddress] = useState('');

  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsLoading(true);

    try {
      await login(username, password);
    } catch (err: any) {
      setError(err.message || 'Login failed. Please check your credentials.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleRegisterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (regUsername.trim().length < 3) {
      setError('Username must be at least 3 characters long');
      return;
    }
    if (regPassword.length < 4) {
      setError('Password must be at least 4 characters long');
      return;
    }
    if (!regFullName.trim()) {
      setError('Full name is required');
      return;
    }

    setIsLoading(true);
    try {
      await register({
        username: regUsername.trim(),
        password: regPassword,
        fullName: regFullName.trim(),
        contactNumber: regPhone.trim(),
        email: regEmail.trim(),
        address: regAddress.trim(),
      });
    } catch (err: any) {
      setError(err.message || 'Registration failed. Username may already exist.');
    } finally {
      setIsLoading(false);
    }
  };

  const setDemoAccount = (u: string, p: string) => {
    setMode('login');
    setUsername(u);
    setPassword(p);
    setError(null);
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col md:flex-row">
      {/* Left Farm-Themed Branding Panel */}
      <div className="w-full md:w-1/2 bg-gradient-to-br from-emerald-800 via-emerald-900 to-teal-950 text-white p-8 md:p-14 flex flex-col justify-between relative overflow-hidden">
        <div className="absolute top-0 right-0 -mr-20 -mt-20 w-96 h-96 rounded-full bg-emerald-500/10 blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-0 -ml-20 -mb-20 w-96 h-96 rounded-full bg-teal-500/10 blur-3xl pointer-events-none" />

        <div className="relative z-10">
          <div className="flex items-center gap-3 mb-8">
            <div className="w-12 h-12 rounded-2xl bg-white/10 backdrop-blur-md border border-white/20 flex items-center justify-center shadow-lg">
              <Wheat className="w-7 h-7 text-emerald-300" />
            </div>
            <div>
              <h1 className="text-2xl font-bold tracking-tight text-white">{t.common.appName}</h1>
              <p className="text-xs text-emerald-300 uppercase tracking-widest font-semibold">
                {t.common.appSubtitle}
              </p>
            </div>
          </div>

          <div className="max-w-md">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-emerald-500/20 text-emerald-200 border border-emerald-400/30 mb-4">
              <ShieldCheck className="w-3.5 h-3.5" /> {t.auth.thesisBadge}
            </span>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight leading-tight">
              {t.auth.heroTitle}
            </h2>
            <p className="mt-4 text-emerald-100/80 text-sm sm:text-base leading-relaxed">
              {t.auth.heroDesc}
            </p>

            <div className="mt-8 space-y-3">
              {[t.auth.feat1, t.auth.feat2, t.auth.feat3, t.auth.feat4].map((feat, idx) => (
                <div key={idx} className="flex items-center gap-2.5 text-xs sm:text-sm text-emerald-100/90">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span>{feat}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Footer info in brand panel */}
        <div className="relative z-10 mt-10 pt-6 border-t border-emerald-800/80 flex items-center justify-between text-xs text-emerald-300/70">
          <span>{t.auth.staticDbArch}</span>
          <span>{t.auth.version}</span>
        </div>
      </div>

      {/* Right Form Panel: Tabs for Login vs Register */}
      <div className="w-full md:w-1/2 flex items-center justify-center p-6 sm:p-12 lg:p-14 overflow-y-auto">
        <div className="w-full max-w-md">
          {/* Language Switcher on Login Page */}
          <div className="flex justify-end mb-4">
            <div className="inline-flex items-center gap-1 bg-slate-200/70 rounded-lg p-1">
              <Languages className="w-3.5 h-3.5 text-slate-500 ml-1.5" />
              <button
                type="button"
                onClick={() => setLanguage('en')}
                className={`px-2.5 py-1 text-xs font-bold rounded-md transition-colors cursor-pointer ${
                  language === 'en' ? 'bg-white text-emerald-700 shadow-xs' : 'text-slate-600'
                }`}
              >
                English
              </button>
              <button
                type="button"
                onClick={() => setLanguage('tl')}
                className={`px-2.5 py-1 text-xs font-bold rounded-md transition-colors cursor-pointer ${
                  language === 'tl' ? 'bg-white text-emerald-700 shadow-xs' : 'text-slate-600'
                }`}
              >
                Tagalog
              </button>
            </div>
          </div>

          {/* Mode Switch Tabs */}
          <div className="flex items-center p-1 bg-slate-200/70 rounded-xl mb-6">
            <button
              type="button"
              onClick={() => {
                setMode('login');
                setError(null);
              }}
              className={`flex-1 py-2 text-xs font-bold rounded-lg flex items-center justify-center gap-2 transition-all cursor-pointer ${
                mode === 'login'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <LogIn className="w-3.5 h-3.5" />
              {t.auth.signInTab}
            </button>
            <button
              type="button"
              onClick={() => {
                setMode('register');
                setError(null);
              }}
              className={`flex-1 py-2 text-xs font-bold rounded-lg flex items-center justify-center gap-2 transition-all cursor-pointer ${
                mode === 'register'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <UserPlus className="w-3.5 h-3.5" />
              {t.auth.signUpTab}
            </button>
          </div>

          <div className="mb-6">
            <h2 className="text-2xl font-bold text-slate-900 tracking-tight">
              {mode === 'login' ? t.auth.signInTitle : t.auth.signUpTitle}
            </h2>
            <p className="text-xs text-slate-500 mt-1">
              {mode === 'login' ? t.auth.signInDesc : t.auth.signUpDesc}
            </p>
          </div>

          {error && (
            <div className="mb-5 p-3.5 rounded-xl bg-rose-50 border border-rose-200 flex items-start gap-2.5 text-rose-700 text-xs">
              <AlertCircle className="w-4 h-4 shrink-0 text-rose-500 mt-0.5" />
              <div>
                <p className="font-semibold">
                  {mode === 'login' ? t.auth.signInFailed : t.auth.signUpFailed}
                </p>
                <p className="mt-0.5 text-rose-600">{error}</p>
              </div>
            </div>
          )}

          {/* LOGIN FORM */}
          {mode === 'login' ? (
            <form onSubmit={handleLoginSubmit} className="space-y-4">
              <Input
                label={t.auth.username}
                type="text"
                required
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="e.g. juanfarmer or admin"
                autoComplete="username"
              />

              <Input
                label={t.auth.password}
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                autoComplete="current-password"
              />

              <Button
                type="submit"
                variant="primary"
                size="lg"
                className="w-full mt-2"
                isLoading={isLoading}
                rightIcon={<ArrowRight className="w-4 h-4" />}
              >
                {t.auth.signInButton}
              </Button>
            </form>
          ) : (
            /* REGISTER FORM */
            <form onSubmit={handleRegisterSubmit} className="space-y-3.5">
              <Input
                label={t.auth.fullName}
                required
                value={regFullName}
                onChange={(e) => setRegFullName(e.target.value)}
                placeholder="e.g. Roberto Alvarez"
              />

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <Input
                  label={`${t.auth.username} *`}
                  required
                  value={regUsername}
                  onChange={(e) => setRegUsername(e.target.value)}
                  placeholder="e.g. roberto_farm"
                />
                <Input
                  label={`${t.auth.password} *`}
                  type="password"
                  required
                  value={regPassword}
                  onChange={(e) => setRegPassword(e.target.value)}
                  placeholder="Min 4 chars"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <Input
                  label={t.auth.phone}
                  value={regPhone}
                  onChange={(e) => setRegPhone(e.target.value)}
                  placeholder="+63 912 345 6789"
                />
                <Input
                  label={t.auth.email}
                  type="email"
                  value={regEmail}
                  onChange={(e) => setRegEmail(e.target.value)}
                  placeholder="roberto@farm.ph"
                />
              </div>

              <Input
                label={t.auth.address}
                value={regAddress}
                onChange={(e) => setRegAddress(e.target.value)}
                placeholder="Barangay, City / Municipality, Province"
              />

              <Button
                type="submit"
                variant="primary"
                size="lg"
                className="w-full mt-3"
                isLoading={isLoading}
                rightIcon={<ArrowRight className="w-4 h-4" />}
              >
                {t.auth.createAccountButton}
              </Button>
            </form>
          )}

          {/* Quick Demo Credentials Panel */}
          {mode === 'login' && (
            <div className="mt-8 pt-6 border-t border-slate-200">
              <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2.5">
                {t.auth.demoTitle}
              </p>
              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => setDemoAccount('juanfarmer', 'farmer123')}
                  className="p-2.5 bg-emerald-50 hover:bg-emerald-100/80 border border-emerald-200 rounded-xl text-left transition-colors cursor-pointer"
                >
                  <span className="block text-xs font-bold text-emerald-900">{t.auth.demoFarmer}</span>
                  <span className="block text-[11px] text-emerald-700 mt-0.5">juanfarmer / farmer123</span>
                </button>

                <button
                  type="button"
                  onClick={() => setDemoAccount('admin', 'admin123')}
                  className="p-2.5 bg-slate-100 hover:bg-slate-200/80 border border-slate-300 rounded-xl text-left transition-colors cursor-pointer"
                >
                  <span className="block text-xs font-bold text-slate-900">{t.auth.demoAdmin}</span>
                  <span className="block text-[11px] text-slate-700 mt-0.5">admin / admin123</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
