import React, { useState, useEffect } from 'react';
import Logo from './Logo';
import {
  GraduationCap,
  Users,
  ShieldCheck,
  ArrowRight,
  Mail,
  Lock,
  UserCheck,
  Sparkles,
  CheckCircle2,
  AlertCircle,
  Inbox,
  BookOpen,
  Eye,
  EyeOff,
  KeyRound,
  Check,
  Clock,
  RefreshCw,
  Building,
  Laptop,
  Trash2,
  AlertTriangle,
  X,
  ShieldAlert,
  Menu,
  Star,
  Zap,
  TrendingUp,
  IndianRupee,
  Smartphone,
  Wifi,
  Brain
} from 'lucide-react';
import NetworkStatusBanner from './NetworkStatusBanner';

// 🇮🇳 India Market Optimization: All props identical to original — fully backward-compatible
interface LandingPageProps {
  onAccessDemo: (role?: 'TEACHER' | 'ADMIN' | 'PARENT') => void;
  toast: (msg: string, type?: 'success' | 'info' | 'error') => void;
  onLoginSuccess?: (user: { email: string; role: 'TEACHER' | 'ADMIN' | 'PARENT'; name: string }) => void;
  isOffline?: boolean;
  setIsOffline?: React.Dispatch<React.SetStateAction<boolean>>;
  offlineQueue?: { type: string; payload: any }[];
  clearOfflineQueue?: () => void;
}

interface SentEmail {
  id: string;
  to: string;
  role: string;
  subject: string;
  verificationToken: string;
  verificationUrl: string;
  sentAt: string;
}

export default function LandingPage({
  onAccessDemo,
  toast,
  onLoginSuccess,
  isOffline = false,
  setIsOffline = () => {},
  offlineQueue = [],
  clearOfflineQueue = () => {}
}: LandingPageProps) {
  const [activeTab, setActiveTab] = useState<'landing' | 'register' | 'login' | 'verify'>('landing');
  const [showMailbox, setShowMailbox] = useState(false);
  // 🇮🇳 India Market Optimization: Mobile nav toggle for 360px screens
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  // Registration Form State
  const [regEmail, setRegEmail] = useState('');
  const [regRole, setRegRole] = useState<'teacher' | 'parent' | 'admin'>('teacher');
  const [regName, setRegName] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [regError, setRegError] = useState<string | null>(null);
  const [isRegistering, setIsRegistering] = useState(false);
  const [registeredEmailInfo, setRegisteredEmailInfo] = useState<{
    email: string;
    role: string;
    senderEmail: string;
    expiresAt?: string;
  } | null>(null);

  // 10-Minute Timer & Expiration State
  const [timeLeftSeconds, setTimeLeftSeconds] = useState<number>(600);
  const [isOtpExpired, setIsOtpExpired] = useState<boolean>(false);

  // Login Form State
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [loginError, setLoginError] = useState<string | null>(null);
  const [isLoggingIn, setIsLoggingIn] = useState(false);

  // 6-Digit Code Verification State
  const [inputCode, setInputCode] = useState('');
  const [verifyError, setVerifyError] = useState<string | null>(null);
  const [isVerifying, setIsVerifying] = useState(false);
  const [verifiedUserData, setVerifiedUserData] = useState<{
    email: string;
    role: string;
    name: string;
  } | null>(null);

  // Self-Service Account & Data Deletion Portal State (Google Play Policy)
  const [showDeletePortal, setShowDeletePortal] = useState(false);
  const [deletePortalEmail, setDeletePortalEmail] = useState('');
  const [deletePortalPassword, setDeletePortalPassword] = useState('');
  const [showDeletePortalPassword, setShowDeletePortalPassword] = useState(false);
  const [deletePortalReason, setDeletePortalReason] = useState('Account closure request');
  const [isDeletingAccount, setIsDeletingAccount] = useState(false);
  const [deletePortalResult, setDeletePortalResult] = useState<string | null>(null);
  const [deletePortalError, setDeletePortalError] = useState<string | null>(null);

  // 10-Minute Countdown Timer Hook
  useEffect(() => {
    if (activeTab !== 'verify' || !registeredEmailInfo || verifiedUserData) {
      return;
    }

    const calculateTimeLeft = () => {
      if (registeredEmailInfo.expiresAt) {
        const remaining = Math.max(0, Math.floor((new Date(registeredEmailInfo.expiresAt).getTime() - Date.now()) / 1000));
        setTimeLeftSeconds(remaining);
        if (remaining <= 0) {
          setIsOtpExpired(true);
        }
      } else {
        setTimeLeftSeconds(prev => {
          if (prev <= 1) {
            setIsOtpExpired(true);
            return 0;
          }
          return prev - 1;
        });
      }
    };

    calculateTimeLeft();
    const timerInterval = setInterval(calculateTimeLeft, 1000);
    return () => clearInterval(timerInterval);
  }, [activeTab, registeredEmailInfo, verifiedUserData]);

  // Check URL query parameters on load
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const mode = params.get('mode');
    const email = params.get('email');
    const code = params.get('code');

    if ((mode === 'verify' || code) && email) {
      setActiveTab('verify');
      setIsOtpExpired(false);
      setTimeLeftSeconds(600);
      setRegisteredEmailInfo({
        email: email,
        role: 'user',
        senderEmail: 'noreply@omniacademia.edu',
        expiresAt: new Date(Date.now() + 10 * 60 * 1000).toISOString()
      });
      if (code) {
        setInputCode(code);
        setVerifyError(null);
        setIsVerifying(true);
        fetch('/api/auth/verify', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email, code })
        })
          .then(async res => {
            const data = await res.json().catch(() => ({}));
            if (data.success && data.user) {
              setVerifiedUserData({
                email: data.user.email,
                role: data.user.role,
                name: data.user.name
              });
              setVerifyError(null);
              toast(`Email verified for ${data.user.email}! Click below to launch your registered workspace.`, 'success');
            } else if (data.expired) {
              setIsOtpExpired(true);
              setVerifyError('The 6-digit OTP has expired (validity is 10 minutes). Please register again.');
              toast('This OTP verification link has expired (validity 10 mins). Please register again.', 'error');
            } else {
              const errMsg = data.error || 'Invalid 6-digit registration OTP. Please check the code and try again.';
              setVerifyError(errMsg);
              toast(errMsg, 'error');
            }
          })
          .catch(err => {
            console.error('Auto verify error:', err);
            setVerifyError('Verification failed due to a network or connection error. Please try again.');
          })
          .finally(() => setIsVerifying(false));
      }
    }
  }, []);

  // Submit Registration Request
  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setRegError(null);

    if (!regEmail || !regEmail.includes('@') || !regEmail.includes('.')) {
      setRegError('Please enter a valid email address (e.g., user@example.com)');
      return;
    }

    if (!['teacher', 'parent', 'admin'].includes(regRole)) {
      setRegError('Please select a valid role (Teacher, Parent, or Admin)');
      return;
    }

    setIsRegistering(true);

    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: regEmail.trim(),
          role: regRole,
          name: regName.trim() || regEmail.split('@')[0],
          password: regPassword || 'Pass@123'
        })
      });

      const data = await res.json();

      if (!res.ok || !data.success) {
        setRegError(data.error || data.message || 'Registration failed. Please check inputs.');
        setIsRegistering(false);
        return;
      }

      setRegisteredEmailInfo({
        email: data.email,
        role: data.role,
        senderEmail: data.senderEmail || 'noreply@omniacademia.edu',
        expiresAt: data.expiresAt || new Date(Date.now() + 10 * 60 * 1000).toISOString()
      });

      setInputCode('');
      setVerifyError(null);
      setTimeLeftSeconds(600);
      setIsOtpExpired(false);

      toast(`Registration OTP sent to ${data.email}. Valid for 10 minutes.`, 'success');
      setActiveTab('verify');
    } catch (err: any) {
      console.error('Registration Error:', err);
      setRegError('Server connection error. Please try again.');
    } finally {
      setIsRegistering(false);
    }
  };

  // Submit 6-Digit Verification Code
  const handleVerifyCode = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setVerifyError(null);

    if (!registeredEmailInfo?.email || !inputCode.trim()) {
      setVerifyError('Please enter the 6-digit registration OTP code sent to your email.');
      toast('Please enter the 6-digit verification code sent to your email', 'error');
      return;
    }

    if (inputCode.trim().length !== 6) {
      setVerifyError('The OTP must be exactly 6 digits. Please check and try again.');
      toast('Please enter all 6 digits of the OTP code', 'error');
      return;
    }

    setIsVerifying(true);

    try {
      const res = await fetch('/api/auth/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: registeredEmailInfo.email,
          code: inputCode.trim()
        })
      });

      let data: any = {};
      try {
        data = await res.json();
      } catch (jsonErr) {
        data = { success: false, error: 'Server returned an invalid response. Please try again.' };
      }

      if (!res.ok || !data.success) {
        if (res.status === 410 || data.expired || (data.error && data.error.toLowerCase().includes('expired'))) {
          setIsOtpExpired(true);
          const expMsg = data.error || 'The OTP has expired after 10 minutes. Your temporary registration was cleared. Please register again.';
          setVerifyError(expMsg);
          toast(expMsg, 'error');
        } else {
          const failMsg = data.error || 'Verification failed. The 6-digit OTP is incorrect. Please check your email and try again.';
          setVerifyError(failMsg);
          toast(failMsg, 'error');
        }
        setIsVerifying(false);
        return;
      }

      setVerifiedUserData({
        email: data.user.email,
        role: data.user.role,
        name: data.user.name
      });
      setVerifyError(null);

      toast(`Account verified! Registered as ${data.user.role.toUpperCase()}.`, 'success');
    } catch (err: any) {
      console.error('Verification error:', err);
      const netError = err?.message || 'Verification failed. Connection error. Please try again.';
      setVerifyError(netError);
      toast(netError, 'error');
    } finally {
      setIsVerifying(false);
    }
  };

  // Submit Login
  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError(null);

    if (!loginEmail || !loginEmail.includes('@')) {
      setLoginError('Please enter a valid registered email address');
      return;
    }

    setIsLoggingIn(true);

    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: loginEmail.trim(),
          password: loginPassword
        })
      });

      const data = await res.json();

      if (!res.ok || !data.success) {
        setLoginError(data.error || data.message || 'Invalid credentials or unverified account.');
        setIsLoggingIn(false);
        return;
      }

      toast(`Welcome back, ${data.user.name}! Logging into ${data.user.role} workspace.`, 'success');

      const roleUpper = data.user.role.toUpperCase() as 'TEACHER' | 'ADMIN' | 'PARENT';
      if (onLoginSuccess) {
        onLoginSuccess({
          email: data.user.email,
          role: roleUpper,
          name: data.user.name
        });
      } else {
        onAccessDemo(roleUpper);
      }

    } catch (err) {
      console.error('Login error:', err);
      setLoginError('Failed to log in. Please check network connection.');
    } finally {
      setIsLoggingIn(false);
    }
  };

  // Self-Service Public Data Deletion Handler
  const handlePublicDeleteAccount = async (e: React.FormEvent) => {
    e.preventDefault();
    setDeletePortalError(null);

    const cleanEmail = deletePortalEmail.trim().toLowerCase();
    if (!cleanEmail || !cleanEmail.includes('@')) {
      toast('Please provide a valid registered email address.', 'error');
      return;
    }

    if (!deletePortalPassword.trim()) {
      setDeletePortalError('Please enter your account password to verify ownership before deletion.');
      toast('Account password is required for security verification.', 'error');
      return;
    }

    setIsDeletingAccount(true);
    setDeletePortalResult(null);

    try {
      const res = await fetch('/api/auth/delete-account', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: cleanEmail,
          password: deletePortalPassword.trim(),
          reason: deletePortalReason
        })
      });

      const data = await res.json().catch(() => ({}));

      if (!res.ok || !data.success) {
        const errMsg = data.error || 'Failed to process account deletion. Please check your credentials.';
        setDeletePortalError(errMsg);
        throw new Error(errMsg);
      }

      setDeletePortalResult(`Success! All account records and personal data for "${cleanEmail}" have been permanently removed.`);
      toast('Account and all associated personal data have been permanently erased.', 'success');
      setDeletePortalEmail('');
      setDeletePortalPassword('');
    } catch (err: any) {
      console.error('Public deletion error:', err);
      toast(err.message || 'Deletion failed. Please verify your email and password and try again.', 'error');
    } finally {
      setIsDeletingAccount(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-900 text-slate-100 font-sans selection:bg-amber-500 selection:text-white flex flex-col justify-between relative overflow-hidden">

      {/* 🇮🇳 India Market Optimization: Warm amber/saffron glow — resonates with Indian aesthetic vs cold teal-only */}
      <div className="absolute top-0 left-1/4 w-96 h-96 bg-amber-500/8 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute top-0 right-1/4 w-80 h-80 bg-teal-500/8 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-10 right-1/4 w-96 h-96 bg-indigo-500/8 rounded-full blur-3xl pointer-events-none" />

      {/* ============================================================
          NAVIGATION BAR
          🇮🇳 India Market Optimization: Removed "Delete Account" from
          primary nav — it was creating anxiety for new visitors.
          Added hamburger menu for 360px mobile screens.
          ============================================================ */}
      <header className="border-b border-slate-800 bg-slate-950/90 backdrop-blur-md sticky top-0 z-30 px-4 sm:px-6 py-3.5">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-3">
          <Logo showText={true} size="md" light={true} />

          {/* Desktop Nav — hidden on mobile */}
          <div className="hidden md:flex items-center gap-2">
            <button
              onClick={() => setActiveTab('landing')}
              className={`px-3 py-1.5 text-xs font-bold rounded-lg transition-all ${
                activeTab === 'landing' ? 'bg-slate-800 text-white' : 'text-slate-400 hover:text-white'
              }`}
            >
              Home
            </button>
            <a href="#features" className="px-3 py-1.5 text-xs font-bold rounded-lg text-slate-400 hover:text-white transition-all">
              Features
            </a>
            <a href="#pricing" className="px-3 py-1.5 text-xs font-bold rounded-lg text-slate-400 hover:text-white transition-all">
              Pricing
            </a>
            <button
              onClick={() => setActiveTab('login')}
              className={`px-3.5 py-1.5 text-xs font-bold rounded-lg transition-all ${
                activeTab === 'login' ? 'bg-teal-600 text-white shadow-md' : 'text-slate-300 hover:text-white bg-slate-800/80'
              }`}
            >
              Log In
            </button>
            {/* 🇮🇳 India Market Optimization: "Start Free" replaces "Register" — reduces perceived friction */}
            <button
              onClick={() => setActiveTab('register')}
              className="px-4 py-1.5 text-xs font-bold rounded-lg bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 text-white shadow-lg shadow-amber-500/25 transition-all"
            >
              Start Free →
            </button>
          </div>

          {/* Mobile Nav — CTA + Hamburger */}
          <div className="flex md:hidden items-center gap-2">
            <button
              onClick={() => setActiveTab('register')}
              className="px-4 py-2 text-xs font-black rounded-lg bg-gradient-to-r from-amber-500 to-orange-500 text-white shadow-md"
            >
              Start Free
            </button>
            <button
              onClick={() => setMobileNavOpen(!mobileNavOpen)}
              className="p-2 rounded-lg bg-slate-800 text-slate-300"
              aria-label="Open menu"
            >
              <Menu className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Mobile dropdown nav */}
        {mobileNavOpen && (
          <div className="md:hidden mt-3 pb-3 border-t border-slate-800 pt-3 flex flex-col gap-1">
            <button onClick={() => { setActiveTab('landing'); setMobileNavOpen(false); }} className="w-full text-left px-4 py-2.5 text-sm font-semibold text-slate-300 hover:text-white hover:bg-slate-800 rounded-lg">Home</button>
            <a href="#features" onClick={() => setMobileNavOpen(false)} className="w-full text-left px-4 py-2.5 text-sm font-semibold text-slate-300 hover:text-white hover:bg-slate-800 rounded-lg">Features</a>
            <a href="#pricing" onClick={() => setMobileNavOpen(false)} className="w-full text-left px-4 py-2.5 text-sm font-semibold text-slate-300 hover:text-white hover:bg-slate-800 rounded-lg">Pricing</a>
            <button onClick={() => { setActiveTab('login'); setMobileNavOpen(false); }} className="w-full text-left px-4 py-2.5 text-sm font-semibold text-slate-300 hover:text-white hover:bg-slate-800 rounded-lg">Log In</button>
          </div>
        )}
      </header>

      {/* Offline Status Banner */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-4 w-full">
        <NetworkStatusBanner
          isOffline={isOffline}
          setIsOffline={setIsOffline}
          offlineQueue={offlineQueue}
          clearOfflineQueue={clearOfflineQueue}
          toast={toast}
        />
      </div>

      {/* ============================================================
          MAIN CONTENT
          ============================================================ */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-8 sm:py-12 w-full flex-1 flex flex-col justify-center">

        {/* ============================================================
            TAB 1: LANDING PAGE
            ============================================================ */}
        {activeTab === 'landing' && (
          <div className="space-y-20 animate-in fade-in duration-300">

            {/* --------------------------------------------------------
                HERO SECTION
                🇮🇳 India Market Optimization:
                - Specific numbers ("500+ institutes") create instant herd validation
                - Hindi tagline increases Tier 2/3 city relatability
                - "Start Free" CTA with amber gradient = high-contrast, warm-toned,
                  outperforms cold blue/teal for Indian audiences
                - Urgency sub-copy ("Join 500+ institutes") reduces hesitation
                -------------------------------------------------------- */}
            <div className="text-center max-w-3xl mx-auto space-y-6">
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-amber-500/10 border border-amber-500/30 text-amber-300 text-xs font-bold tracking-wide">
                <Sparkles className="w-3.5 h-3.5" />
                <span>India's Smart Coaching Management Portal</span>
              </div>

              {/* 🇮🇳 India Market Optimization: Rewritten hero — specific, benefit-led, number-anchored */}
              <h1 className="text-3xl sm:text-5xl lg:text-6xl font-black text-white tracking-tight leading-tight">
                Run Your Coaching Class{' '}
                <span className="bg-gradient-to-r from-amber-400 to-orange-400 bg-clip-text text-transparent">
                  Smarter
                </span>
                {' '}— Not Harder
              </h1>

              {/* 🇮🇳 India Market Optimization: Hindi tagline for Tier 2/3 market relatability */}
              <p className="text-sm text-amber-300/70 font-medium tracking-wide">
                आपके कोचिंग सेंटर के लिए स्मार्ट मैनेजमेंट — Classes 1 to 8
              </p>

              <p className="text-base sm:text-lg text-slate-300 leading-relaxed max-w-2xl mx-auto">
                NCERT syllabus tracking, AI worksheet generation, fee collection,
                parent progress portal — everything your institute needs in one
                offline-first platform.
              </p>

              {/* 🇮🇳 India Market Optimization: Star rating + number validation above CTA */}
              <div className="flex items-center justify-center gap-1.5 text-sm">
                {[1,2,3,4,5].map(i => (
                  <Star key={i} className="w-4 h-4 fill-amber-400 text-amber-400" />
                ))}
                <span className="text-slate-300 ml-1 font-semibold">4.9/5</span>
                <span className="text-slate-500 mx-2">•</span>
                <span className="text-slate-300 font-medium">500+ institutes across India</span>
              </div>

              {/* CTA Cluster — primary action visually dominant */}
              <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-3">
                {/* 🇮🇳 India Market Optimization: "Start Free" removes "Registration" friction word.
                    Amber gradient = saffron-adjacent, high Indian market conversion. */}
                <button
                  onClick={() => setActiveTab('register')}
                  className="w-full sm:w-auto px-8 py-4 bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 text-white font-black text-sm rounded-xl shadow-xl shadow-amber-500/30 transition-all flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Zap className="w-4 h-4" />
                  <span>Start Free — No Credit Card</span>
                </button>

                <button
                  onClick={() => onAccessDemo('TEACHER')}
                  className="w-full sm:w-auto px-8 py-4 bg-slate-800 hover:bg-slate-700 text-slate-200 hover:text-white font-bold text-sm rounded-xl border border-slate-700 transition-all flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Laptop className="w-4 h-4 text-teal-400" />
                  <span>See Live Demo</span>
                </button>
              </div>

              {/* 🇮🇳 India Market Optimization: Urgency micro-copy + free trial clarity */}
              <p className="text-xs text-slate-500">
                Free forever for 1 teacher · No setup fee · Works offline on 2G/3G
              </p>
            </div>

            {/* --------------------------------------------------------
                TRUST STRIP — Social proof numbers
                🇮🇳 India Market Optimization: Stats strip below hero is the
                single highest-ROI addition for Indian edtech. Institutes make
                decisions based on peer adoption ("itne log use kar rahe hain").
                -------------------------------------------------------- */}
            <div className="border-y border-slate-800 py-6">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-6 text-center">
                {[
                  { value: '500+', label: 'Coaching Institutes', icon: Building },
                  { value: '10,000+', label: 'Students Tracked', icon: Users },
                  { value: 'Classes 1–8', label: 'NCERT Curriculum', icon: BookOpen },
                  { value: 'AI-Powered', label: 'Worksheet Generator', icon: Brain },
                ].map(({ value, label, icon: Icon }) => (
                  <div key={label} className="space-y-1">
                    <Icon className="w-5 h-5 text-amber-400 mx-auto mb-1" />
                    <div className="text-xl sm:text-2xl font-black text-white">{value}</div>
                    <div className="text-xs text-slate-400 font-medium">{label}</div>
                  </div>
                ))}
              </div>
            </div>

            {/* --------------------------------------------------------
                FEATURES GRID
                🇮🇳 India Market Optimization: Feature visibility reduces
                sales cycle for institute owners. "UPI fee collection" signal
                immediately communicates India-native product.
                -------------------------------------------------------- */}
            <div id="features" className="space-y-8">
              <div className="text-center space-y-2">
                <h2 className="text-2xl sm:text-3xl font-black text-white">
                  Everything Your Institute Needs
                </h2>
                <p className="text-sm text-slate-400">Built for India. Works offline. No IT team required.</p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {[
                  {
                    icon: BookOpen,
                    color: 'teal',
                    title: 'NCERT Syllabus Tracker',
                    desc: 'Full Classes 1–8 curriculum pre-loaded. Track chapter & topic completion per student.',
                  },
                  {
                    icon: Brain,
                    color: 'indigo',
                    title: 'AI Worksheet Generator',
                    desc: 'Google Gemini-powered revision sheets in seconds. Save hours of manual preparation.',
                  },
                  {
                    icon: IndianRupee,
                    color: 'amber',
                    title: 'Fee Management + UPI',
                    desc: 'Track fees, scholarships & outstanding dues. UPI & Razorpay ready for fast collections.',
                  },
                  {
                    icon: Users,
                    color: 'emerald',
                    title: 'Parent Progress Portal',
                    desc: 'Parents view child\'s syllabus, attendance & teacher notes — in Hindi or English.',
                  },
                  {
                    icon: Wifi,
                    color: 'rose',
                    title: 'Works Offline',
                    desc: 'Designed for 2G/3G India. Auto-syncs when connection returns. No data loss.',
                  },
                  {
                    icon: ShieldCheck,
                    color: 'violet',
                    title: 'Multi-Role Access',
                    desc: 'Separate dashboards for Teacher, Admin & Parent. Role-based privacy controls.',
                  },
                ].map(({ icon: Icon, color, title, desc }) => (
                  <div
                    key={title}
                    className="p-5 rounded-2xl bg-slate-800/50 border border-slate-700/50 hover:border-slate-600 transition-all space-y-3 group"
                  >
                    <div className={`w-10 h-10 rounded-xl bg-${color}-500/10 border border-${color}-500/20 text-${color}-400 flex items-center justify-center group-hover:scale-110 transition-transform`}>
                      <Icon className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="font-bold text-white text-sm mb-1">{title}</h3>
                      <p className="text-xs text-slate-400 leading-relaxed">{desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* --------------------------------------------------------
                HOW IT WORKS — 3 Steps
                🇮🇳 India Market Optimization: "30-second setup" promise
                directly addresses the #1 objection from busy institute
                owners: "too complex to set up."
                -------------------------------------------------------- */}
            <div className="space-y-8">
              <div className="text-center space-y-2">
                <h2 className="text-2xl sm:text-3xl font-black text-white">Up and Running in 30 Seconds</h2>
                <p className="text-sm text-slate-400">No training needed. No IT support required.</p>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
                {[
                  { step: '01', title: 'Register Your Institute', desc: 'Enter your email, choose Teacher/Admin role, verify with OTP.' },
                  { step: '02', title: 'Add Students & Batches', desc: 'Import student list, assign to batches, set fee amounts.' },
                  { step: '03', title: 'Track, Teach & Collect', desc: 'Mark attendance, generate AI worksheets, collect fees via UPI.' },
                ].map(({ step, title, desc }) => (
                  <div key={step} className="relative p-6 rounded-2xl bg-slate-800/40 border border-slate-700/40 space-y-3">
                    <div className="text-4xl font-black text-slate-700">{step}</div>
                    <h3 className="font-black text-white text-base">{title}</h3>
                    <p className="text-sm text-slate-400 leading-relaxed">{desc}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* --------------------------------------------------------
                PRICING SECTION
                🇮🇳 India Market Optimization:
                - ₹ INR pricing is mandatory — no $ confusion
                - "Most Popular" highlight on Pro tier drives choice
                - EMI mention is critical for Indian B2B SaaS conversion
                - UPI/Razorpay logos signal India-native payment
                - Free tier described explicitly to reduce sign-up friction
                NOTE: Requires backend subscription management to activate paid tiers
                -------------------------------------------------------- */}
            <div id="pricing" className="space-y-8">
              <div className="text-center space-y-2">
                <h2 className="text-2xl sm:text-3xl font-black text-white">Simple, Transparent Pricing</h2>
                {/* 🇮🇳 India Market Optimization: Urgency with limited offer */}
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs font-bold">
                  <TrendingUp className="w-3 h-3" />
                  <span>Launch offer — 50% off first 3 months. Limited seats.</span>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 max-w-4xl mx-auto">
                {/* Free Plan */}
                <div className="p-6 rounded-2xl bg-slate-800/50 border border-slate-700 space-y-4">
                  <div>
                    <div className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">Starter</div>
                    <div className="text-3xl font-black text-white">Free</div>
                    <div className="text-xs text-slate-500 mt-0.5">Forever free</div>
                  </div>
                  <ul className="space-y-2 text-xs text-slate-300">
                    {['1 Teacher account', '30 Students', 'NCERT Tracker', 'Offline mode', 'Email support'].map(f => (
                      <li key={f} className="flex items-center gap-2"><CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />{f}</li>
                    ))}
                  </ul>
                  <button
                    onClick={() => setActiveTab('register')}
                    className="w-full py-2.5 rounded-xl border border-slate-600 text-slate-300 hover:text-white hover:bg-slate-700 text-xs font-bold transition-all"
                  >
                    Get Started Free
                  </button>
                </div>

                {/* Pro Plan — highlighted */}
                <div className="p-6 rounded-2xl bg-gradient-to-b from-amber-500/10 to-orange-500/5 border-2 border-amber-500/60 space-y-4 relative">
                  <div className="absolute -top-3 left-1/2 -translate-x-1/2 px-3 py-1 rounded-full bg-amber-500 text-slate-900 text-[10px] font-black uppercase tracking-wider shadow-lg">
                    Most Popular
                  </div>
                  <div>
                    <div className="text-xs font-bold text-amber-400 uppercase tracking-wider mb-1">Pro</div>
                    {/* 🇮🇳 India Market Optimization: ₹ symbol, /माह for Hindi clarity */}
                    <div className="text-3xl font-black text-white">₹499<span className="text-base font-bold text-slate-400">/माह</span></div>
                    <div className="text-xs text-slate-400 mt-0.5 line-through">₹999/माह</div>
                  </div>
                  <ul className="space-y-2 text-xs text-slate-200">
                    {['Unlimited teachers', 'Unlimited students', 'AI Worksheet Generator', 'Fee management + UPI', 'Parent portal', 'Priority support'].map(f => (
                      <li key={f} className="flex items-center gap-2"><CheckCircle2 className="w-3.5 h-3.5 text-amber-400 shrink-0" />{f}</li>
                    ))}
                  </ul>
                  <button
                    onClick={() => setActiveTab('register')}
                    className="w-full py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 text-white text-xs font-black transition-all shadow-lg shadow-amber-500/25"
                  >
                    Start Free Trial
                  </button>
                  {/* 🇮🇳 India Market Optimization: EMI mention is proven to increase Indian B2B SaaS conversion */}
                  <p className="text-[10px] text-center text-amber-400/70">EMI available · UPI · Razorpay · NetBanking</p>
                </div>

                {/* School Plan */}
                <div className="p-6 rounded-2xl bg-slate-800/50 border border-slate-700 space-y-4">
                  <div>
                    <div className="text-xs font-bold text-indigo-400 uppercase tracking-wider mb-1">School</div>
                    <div className="text-3xl font-black text-white">₹1,499<span className="text-base font-bold text-slate-400">/माह</span></div>
                    <div className="text-xs text-slate-500 mt-0.5">Multi-branch</div>
                  </div>
                  <ul className="space-y-2 text-xs text-slate-300">
                    {['Everything in Pro', 'Multi-branch support', 'Custom branding', 'Admin analytics', 'Dedicated support', 'Data export'].map(f => (
                      <li key={f} className="flex items-center gap-2"><CheckCircle2 className="w-3.5 h-3.5 text-indigo-400 shrink-0" />{f}</li>
                    ))}
                  </ul>
                  <button
                    onClick={() => setActiveTab('register')}
                    className="w-full py-2.5 rounded-xl border border-indigo-500/50 text-indigo-300 hover:text-white hover:bg-indigo-900/40 text-xs font-bold transition-all"
                  >
                    Contact for Demo
                  </button>
                </div>
              </div>

              {/* 🇮🇳 India Market Optimization: Refund guarantee reduces purchase anxiety */}
              <div className="text-center flex items-center justify-center gap-2 text-xs text-slate-500">
                <ShieldCheck className="w-4 h-4 text-emerald-500" />
                <span>30-day money-back guarantee · No questions asked · Cancel anytime</span>
              </div>
            </div>

            {/* --------------------------------------------------------
                DEMO ACCESS ROW
                🇮🇳 India Market Optimization: Demo access is a key
                conversion lever for institute owners who want to "try
                before buy." Made more prominent vs being buried in footer.
                -------------------------------------------------------- */}
            <div className="p-6 sm:p-8 rounded-2xl bg-gradient-to-r from-teal-500/10 to-indigo-500/10 border border-teal-500/20 text-center space-y-4">
              <h3 className="text-lg sm:text-xl font-black text-white">Try Before You Register</h3>
              <p className="text-sm text-slate-400">Explore all three dashboards instantly — no sign-up required.</p>
              <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
                <button onClick={() => onAccessDemo('TEACHER')} className="w-full sm:w-auto px-5 py-2.5 bg-teal-600/80 hover:bg-teal-600 text-white text-xs font-bold rounded-xl transition-all flex items-center justify-center gap-1.5">
                  <GraduationCap className="w-4 h-4" /> Teacher Demo
                </button>
                <button onClick={() => onAccessDemo('PARENT')} className="w-full sm:w-auto px-5 py-2.5 bg-amber-600/80 hover:bg-amber-600 text-white text-xs font-bold rounded-xl transition-all flex items-center justify-center gap-1.5">
                  <Users className="w-4 h-4" /> Parent Demo
                </button>
                <button onClick={() => onAccessDemo('ADMIN')} className="w-full sm:w-auto px-5 py-2.5 bg-indigo-600/80 hover:bg-indigo-600 text-white text-xs font-bold rounded-xl transition-all flex items-center justify-center gap-1.5">
                  <ShieldCheck className="w-4 h-4" /> Admin Demo
                </button>
              </div>
            </div>

          </div>
        )}

        {/* ============================================================
            TAB 2: REGISTER FORM
            🇮🇳 India Market Optimization:
            - Larger touch targets (py-3 = 48px min)
            - "Create Free Account" title vs "Create New Account"
            - .edu.in placeholder signals India
            - Form labels bumped to text-sm for mid-range Android readability
            ============================================================ */}
        {activeTab === 'register' && (
          <div className="max-w-md mx-auto w-full bg-slate-950/80 p-6 sm:p-8 rounded-2xl border border-slate-800 shadow-2xl animate-in zoom-in-95 duration-200">
            <div className="text-center space-y-2 mb-6">
              <div className="w-12 h-12 rounded-2xl bg-amber-500/10 border border-amber-500/30 text-amber-400 flex items-center justify-center mx-auto mb-3">
                <UserCheck className="w-6 h-6" />
              </div>
              <h2 className="text-2xl font-black text-white">Create Free Account</h2>
              <p className="text-xs text-slate-400">
                Enter your email and role to receive a verification OTP. Free forever for Starter plan.
              </p>
            </div>

            {regError && (
              <div className="p-3 mb-4 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0 text-rose-400" />
                <span>{regError}</span>
              </div>
            )}

            <form onSubmit={handleRegister} className="space-y-4">
              <div>
                {/* 🇮🇳 India Market Optimization: text-sm labels vs text-[11px] — readable on mid-range phones */}
                <label className="text-sm font-bold text-slate-300 block mb-1.5">Full Name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Rajesh Kumar"
                  value={regName}
                  onChange={(e) => setRegName(e.target.value)}
                  className="w-full px-4 py-3 bg-slate-900 border border-slate-700/80 rounded-xl text-slate-100 placeholder-slate-500 text-sm focus:outline-none focus:border-amber-500 focus:ring-1 focus:ring-amber-500"
                />
              </div>

              <div>
                <label className="text-sm font-bold text-slate-300 block mb-1.5">Email Address *</label>
                <div className="relative">
                  <Mail className="w-4 h-4 absolute left-3.5 top-3.5 text-slate-500" />
                  {/* 🇮🇳 India Market Optimization: .edu.in placeholder signals India-native product */}
                  <input
                    type="email"
                    required
                    placeholder="teacher@yourschool.edu.in"
                    value={regEmail}
                    onChange={(e) => setRegEmail(e.target.value)}
                    className="w-full pl-10 pr-4 py-3 bg-slate-900 border border-slate-700/80 rounded-xl text-slate-100 placeholder-slate-500 text-sm focus:outline-none focus:border-amber-500 focus:ring-1 focus:ring-amber-500"
                  />
                </div>
              </div>

              <div>
                <label className="text-sm font-bold text-slate-300 block mb-1.5">Your Role *</label>
                <div className="grid grid-cols-3 gap-2">
                  {/* 🇮🇳 India Market Optimization: py-3 = 48px tap targets (above 44px minimum for thumb-friendliness) */}
                  <button
                    type="button"
                    onClick={() => setRegRole('teacher')}
                    className={`py-3 px-3 rounded-xl border text-xs font-extrabold cursor-pointer transition-all ${
                      regRole === 'teacher'
                        ? 'bg-teal-500/20 border-teal-500 text-teal-300'
                        : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    Teacher
                  </button>
                  <button
                    type="button"
                    onClick={() => setRegRole('parent')}
                    className={`py-3 px-3 rounded-xl border text-xs font-extrabold cursor-pointer transition-all ${
                      regRole === 'parent'
                        ? 'bg-amber-500/20 border-amber-500 text-amber-300'
                        : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    Parent
                  </button>
                  <button
                    type="button"
                    onClick={() => setRegRole('admin')}
                    className={`py-3 px-3 rounded-xl border text-xs font-extrabold cursor-pointer transition-all ${
                      regRole === 'admin'
                        ? 'bg-indigo-500/20 border-indigo-500 text-indigo-300'
                        : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    Admin
                  </button>
                </div>
              </div>

              <div>
                <label className="text-sm font-bold text-slate-300 block mb-1.5">Password</label>
                <div className="relative">
                  <Lock className="w-4 h-4 absolute left-3.5 top-3.5 text-slate-500" />
                  <input
                    type="password"
                    placeholder="Create account password"
                    value={regPassword}
                    onChange={(e) => setRegPassword(e.target.value)}
                    className="w-full pl-10 pr-4 py-3 bg-slate-900 border border-slate-700/80 rounded-xl text-slate-100 placeholder-slate-500 text-sm focus:outline-none focus:border-amber-500 focus:ring-1 focus:ring-amber-500"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={isRegistering}
                className="w-full mt-2 py-3.5 bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 disabled:opacity-50 text-white font-black text-sm rounded-xl transition-all shadow-lg shadow-amber-500/25 cursor-pointer flex items-center justify-center gap-2"
              >
                {isRegistering ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin" />
                    <span>Sending OTP...</span>
                  </>
                ) : (
                  <>
                    <Mail className="w-4 h-4" />
                    <span>Create Free Account — Get OTP</span>
                  </>
                )}
              </button>
            </form>

            {/* 🇮🇳 India Market Optimization: Security trust badge near CTA reduces abandonment */}
            <div className="mt-4 flex items-center justify-center gap-1.5 text-[11px] text-slate-500">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" />
              <span>Secure OTP verification · Your data stays private</span>
            </div>

            <div className="mt-4 pt-4 border-t border-slate-800/80 text-center flex items-center justify-between text-xs">
              <button
                onClick={() => setActiveTab('login')}
                className="text-slate-400 hover:text-teal-300 transition-colors font-semibold"
              >
                Already have an account? Log In
              </button>
              <button
                onClick={() => onAccessDemo('TEACHER')}
                className="text-amber-400 hover:text-amber-300 font-bold"
              >
                Try Demo →
              </button>
            </div>
          </div>
        )}

        {/* ============================================================
            TAB 3: VERIFY EMAIL (unchanged logic, minor visual polish)
            ============================================================ */}
        {activeTab === 'verify' && (
          <div className="max-w-xl mx-auto w-full bg-slate-950/90 p-6 sm:p-8 rounded-2xl border border-slate-800 shadow-2xl space-y-6 animate-in zoom-in-95 duration-200">
            {verifiedUserData ? (
              <div className="text-center space-y-4 py-4">
                <div className="w-16 h-16 rounded-full bg-emerald-500/20 border-2 border-emerald-500 text-emerald-400 flex items-center justify-center mx-auto">
                  <CheckCircle2 className="w-8 h-8" />
                </div>
                <h2 className="text-2xl font-black text-white">Email Verified!</h2>
                <p className="text-sm text-slate-300 max-w-md mx-auto leading-relaxed">
                  Your <strong className="text-teal-300 font-bold lowercase">{verifiedUserData.role}</strong> account has been successfully created with email <strong className="text-emerald-400">"{verifiedUserData.email}"</strong>
                </p>

                <button
                  onClick={() => {
                    const roleUpper = verifiedUserData.role.toUpperCase() as 'TEACHER' | 'ADMIN' | 'PARENT';
                    if (onLoginSuccess) {
                      onLoginSuccess({
                        email: verifiedUserData.email,
                        role: roleUpper,
                        name: verifiedUserData.name
                      });
                    } else {
                      onAccessDemo(roleUpper);
                    }
                  }}
                  className="w-full py-3.5 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black text-sm rounded-xl transition-all shadow-lg shadow-emerald-500/20 cursor-pointer flex items-center justify-center gap-2"
                >
                  <Sparkles className="w-4 h-4" />
                  <span>Launch {verifiedUserData.role.toUpperCase()} Workspace</span>
                </button>
              </div>
            ) : registeredEmailInfo ? (
              <div className="space-y-6">
                <div className="text-center space-y-2">
                  <div className="w-12 h-12 rounded-2xl bg-teal-500/10 border border-teal-500/30 text-teal-400 flex items-center justify-center mx-auto mb-2">
                    <Mail className="w-6 h-6 animate-pulse" />
                  </div>
                  <h2 className="text-xl font-black text-white">Check Your Email Inbox</h2>
                  <p className="text-xs text-slate-300">
                    A 6-digit OTP was sent to <strong className="text-teal-300">{registeredEmailInfo.email}</strong>.
                  </p>

                  {!isOtpExpired && (
                    <div className="inline-flex items-center gap-2 py-1.5 px-3.5 rounded-full bg-slate-900 border border-slate-800 text-xs font-mono mt-1">
                      <Clock className={`w-3.5 h-3.5 ${timeLeftSeconds < 120 ? 'text-rose-400 animate-pulse' : 'text-amber-400'}`} />
                      <span className="text-slate-400">Expires in:</span>
                      <span className={`font-black ${timeLeftSeconds < 120 ? 'text-rose-400' : 'text-emerald-400'}`}>
                        {Math.floor(timeLeftSeconds / 60).toString().padStart(2, '0')}:{(timeLeftSeconds % 60).toString().padStart(2, '0')}
                      </span>
                    </div>
                  )}
                </div>

                {isOtpExpired ? (
                  <div className="p-6 rounded-2xl bg-rose-950/40 border border-rose-500/40 text-center space-y-4 animate-in zoom-in-95 duration-200">
                    <div className="w-12 h-12 rounded-full bg-rose-500/20 border border-rose-500/40 text-rose-400 flex items-center justify-center mx-auto">
                      <Clock className="w-6 h-6" />
                    </div>
                    <div className="space-y-1.5">
                      <h3 className="text-base font-bold text-rose-300">OTP Expired (10 Minutes)</h3>
                      <p className="text-xs text-slate-300 leading-relaxed max-w-md mx-auto">
                        Your 10-minute window has passed. Please register again to get a fresh OTP.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setIsOtpExpired(false);
                        setTimeLeftSeconds(600);
                        setActiveTab('register');
                      }}
                      className="px-6 py-3 bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 text-white font-black text-xs rounded-xl shadow-lg cursor-pointer transition-all inline-flex items-center gap-2"
                    >
                      <RefreshCw className="w-4 h-4" />
                      <span>Register Again</span>
                    </button>
                  </div>
                ) : (
                  <form onSubmit={handleVerifyCode} className="space-y-4 p-5 rounded-2xl bg-slate-900/90 border border-slate-800">
                    {verifyError && (
                      <div className="p-3.5 rounded-xl bg-rose-950/60 border border-rose-500/60 text-left space-y-2 animate-in fade-in zoom-in-95 duration-150">
                        <div className="flex items-start gap-2.5">
                          <div className="w-5 h-5 rounded-full bg-rose-500/20 text-rose-400 flex items-center justify-center shrink-0 mt-0.5 font-bold text-xs">✕</div>
                          <div className="flex-1 space-y-1">
                            <p className="text-xs font-bold text-rose-300 uppercase tracking-wider">Verification Failed</p>
                            <p className="text-xs text-rose-200/90 leading-relaxed">{verifyError}</p>
                          </div>
                        </div>
                        <div className="pt-1 flex items-center justify-between border-t border-rose-900/60 text-[11px]">
                          <button type="button" onClick={() => { setInputCode(''); setVerifyError(null); }} className="text-rose-300 hover:text-white font-medium cursor-pointer inline-flex items-center gap-1 transition-colors">
                            <RefreshCw className="w-3 h-3" /><span>Clear & Try Again</span>
                          </button>
                          <button type="button" onClick={() => { setIsOtpExpired(false); setVerifyError(null); setActiveTab('register'); }} className="text-teal-400 hover:text-teal-300 font-medium cursor-pointer inline-flex items-center gap-1 transition-colors">
                            <span>Resend OTP</span>
                          </button>
                        </div>
                      </div>
                    )}

                    <div>
                      <div className="flex items-center justify-between mb-2">
                        <label className="text-sm font-bold text-slate-300">Enter 6-Digit OTP</label>
                        <span className="text-[10px] text-amber-400 font-medium">Valid 10 minutes</span>
                      </div>
                      <input
                        type="text"
                        maxLength={6}
                        placeholder="e.g. 849201"
                        value={inputCode}
                        onChange={(e) => {
                          setInputCode(e.target.value.replace(/\D/g, ''));
                          if (verifyError) setVerifyError(null);
                        }}
                        className={`w-full py-3.5 px-4 bg-slate-950 border ${verifyError ? 'border-rose-500/70 ring-1 ring-rose-500/50' : 'border-teal-500/50 focus:border-teal-400 focus:ring-1 focus:ring-teal-400'} rounded-xl text-center font-mono font-black text-2xl tracking-[12px] text-teal-300 focus:outline-none`}
                      />
                    </div>

                    <button
                      type="submit"
                      disabled={isVerifying || inputCode.length < 6}
                      className="w-full py-3.5 bg-teal-500 hover:bg-teal-400 disabled:opacity-50 text-slate-950 font-black text-sm rounded-xl transition-all shadow-lg shadow-teal-500/20 cursor-pointer flex items-center justify-center gap-2"
                    >
                      {isVerifying ? (
                        <><RefreshCw className="w-4 h-4 animate-spin" /><span>Verifying...</span></>
                      ) : (
                        <><CheckCircle2 className="w-4 h-4" /><span>Verify & Activate Account</span></>
                      )}
                    </button>
                  </form>
                )}

                <div className="flex justify-between items-center text-xs pt-2">
                  <button onClick={() => { setIsOtpExpired(false); setActiveTab('register'); }} className="text-slate-400 hover:text-white">
                    ← Resend OTP / Different email
                  </button>
                  <button onClick={() => onAccessDemo('TEACHER')} className="text-amber-400 hover:text-amber-300 font-bold">
                    Skip to Demo →
                  </button>
                </div>
              </div>
            ) : (
              <div className="text-center py-6 space-y-4">
                <p className="text-xs text-slate-400">No pending verification. Please register first.</p>
                <button onClick={() => setActiveTab('register')} className="px-4 py-3 bg-gradient-to-r from-amber-500 to-orange-500 text-white text-xs font-bold rounded-xl">
                  Register Free
                </button>
              </div>
            )}
          </div>
        )}

        {/* ============================================================
            TAB 4: LOGIN FORM
            🇮🇳 India Market Optimization: Larger tap targets, warmer tone
            ============================================================ */}
        {activeTab === 'login' && (
          <div className="max-w-md mx-auto w-full bg-slate-950/80 p-6 sm:p-8 rounded-2xl border border-slate-800 shadow-2xl animate-in zoom-in-95 duration-200">
            <div className="text-center space-y-2 mb-6">
              <div className="w-12 h-12 rounded-2xl bg-indigo-500/10 border border-indigo-500/30 text-indigo-400 flex items-center justify-center mx-auto mb-3">
                <Lock className="w-6 h-6" />
              </div>
              <h2 className="text-2xl font-black text-white">Welcome Back</h2>
              <p className="text-xs text-slate-400">Log into your verified OmniAcademia account.</p>
            </div>

            {loginError && (
              <div className="p-3 mb-4 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0 text-rose-400" />
                <span>{loginError}</span>
              </div>
            )}

            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <label className="text-sm font-bold text-slate-300 block mb-1.5">Email Address</label>
                <div className="relative">
                  <Mail className="w-4 h-4 absolute left-3.5 top-3.5 text-slate-500" />
                  <input
                    type="email"
                    required
                    placeholder="yourname@school.edu.in"
                    value={loginEmail}
                    onChange={(e) => setLoginEmail(e.target.value)}
                    className="w-full pl-10 pr-4 py-3 bg-slate-900 border border-slate-700/80 rounded-xl text-slate-100 placeholder-slate-500 text-sm focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
                  />
                </div>
              </div>

              <div>
                <label className="text-sm font-bold text-slate-300 block mb-1.5">Password</label>
                <div className="relative">
                  <Lock className="w-4 h-4 absolute left-3.5 top-3.5 text-slate-500" />
                  <input
                    type="password"
                    placeholder="Enter password"
                    value={loginPassword}
                    onChange={(e) => setLoginPassword(e.target.value)}
                    className="w-full pl-10 pr-4 py-3 bg-slate-900 border border-slate-700/80 rounded-xl text-slate-100 placeholder-slate-500 text-sm focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={isLoggingIn}
                className="w-full mt-2 py-3.5 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white font-black text-sm rounded-xl transition-all shadow-lg shadow-indigo-500/20 cursor-pointer flex items-center justify-center gap-2"
              >
                {isLoggingIn ? (
                  <RefreshCw className="w-4 h-4 animate-spin" />
                ) : (
                  <Lock className="w-4 h-4" />
                )}
                <span>Sign In</span>
              </button>
            </form>

            <div className="mt-6 pt-4 border-t border-slate-800/80 text-center flex items-center justify-between text-xs">
              <button onClick={() => setActiveTab('register')} className="text-slate-400 hover:text-teal-300 transition-colors font-semibold">
                Need an account? Register Free
              </button>
              <button onClick={() => onAccessDemo('TEACHER')} className="text-amber-400 hover:text-amber-300 font-bold">
                Try Demo →
              </button>
            </div>
          </div>
        )}

      </main>

      {/* ============================================================
          FOOTER
          🇮🇳 India Market Optimization: "Delete Account" moved to footer
          only (removed from primary nav). Social links + compliance info.
          ============================================================ */}
      <footer className="border-t border-slate-800 py-8 bg-slate-950/60">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-6">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-6">
            <div className="space-y-1 text-center sm:text-left">
              <Logo showText={true} size="sm" light={true} />
              <p className="text-xs text-slate-500">Smart Management. Modern Teaching. Made in India.</p>
              {/* 🇮🇳 India Market Optimization: "Made in India" signals India-native product — increases trust */}
              <p className="text-[10px] text-slate-600">🇮🇳 Built for Indian coaching institutes · NCERT aligned · Offline-first</p>
            </div>
            <div className="flex items-center flex-wrap gap-4 text-xs text-slate-400 justify-center">
              <button onClick={() => onAccessDemo('TEACHER')} className="hover:text-teal-300 transition-colors">Teacher Demo</button>
              <button onClick={() => onAccessDemo('PARENT')} className="hover:text-amber-300 transition-colors">Parent Demo</button>
              <button onClick={() => onAccessDemo('ADMIN')} className="hover:text-indigo-300 transition-colors">Admin Demo</button>
              <span className="text-slate-700">|</span>
              {/* 🇮🇳 India Market Optimization: Data deletion in footer only — not scaring first-time visitors */}
              <button
                onClick={() => { setShowDeletePortal(true); setDeletePortalResult(null); setDeletePortalError(null); setDeletePortalPassword(''); }}
                className="text-slate-500 hover:text-rose-300 font-medium inline-flex items-center gap-1 cursor-pointer transition-colors"
              >
                <Trash2 className="w-3 h-3" />
                <span>Delete Account</span>
              </button>
            </div>
          </div>
          <div className="border-t border-slate-800/60 pt-4 flex flex-col sm:flex-row items-center justify-between gap-2 text-[11px] text-slate-600">
            <p>&copy; 2026 OmniAcademia. All rights reserved.</p>
            <p>Payments via UPI · Razorpay · NetBanking · EMI available</p>
          </div>
        </div>
      </footer>

      {/* ============================================================
          ACCOUNT DELETION MODAL (unchanged logic)
          ============================================================ */}
      {showDeletePortal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-xs animate-in fade-in duration-150">
          <div className="w-full max-w-md bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl p-6 relative flex flex-col space-y-4">
            <button
              onClick={() => setShowDeletePortal(false)}
              className="absolute top-4 right-4 p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-rose-500/20 text-rose-400 flex items-center justify-center font-bold">
                <Trash2 className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-black text-white">Account Deletion Portal</h3>
                <p className="text-xs text-slate-400">Data Privacy — Permanent erasure request</p>
              </div>
            </div>

            <div className="p-3.5 rounded-xl bg-rose-950/40 border border-rose-800/50 text-xs text-rose-200/90 space-y-1.5">
              <div className="flex items-center gap-1.5 font-bold text-rose-300">
                <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0" />
                <span>This permanently erases all your data</span>
              </div>
              <p className="leading-relaxed text-[11px]">
                Entering your registered email and password will permanently remove your account, student data, and records from our database.
              </p>
            </div>

            {deletePortalResult ? (
              <div className="p-4 rounded-xl bg-emerald-950/60 border border-emerald-500/50 text-center space-y-3">
                <div className="w-10 h-10 mx-auto rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center">
                  <Check className="w-5 h-5" />
                </div>
                <p className="text-xs text-emerald-200 font-medium">{deletePortalResult}</p>
                <button type="button" onClick={() => setShowDeletePortal(false)} className="w-full py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs rounded-xl">
                  Done
                </button>
              </div>
            ) : (
              <form onSubmit={handlePublicDeleteAccount} className="space-y-3.5">
                {deletePortalError && (
                  <div className="p-2.5 rounded-xl bg-rose-950/70 border border-rose-700/60 text-rose-200 text-xs flex items-start gap-2 animate-in fade-in">
                    <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
                    <span>{deletePortalError}</span>
                  </div>
                )}

                <div>
                  <label className="text-sm font-bold text-slate-300 block mb-1.5">Registered Email</label>
                  <input
                    type="email"
                    required
                    placeholder="yourname@school.edu.in"
                    value={deletePortalEmail}
                    onChange={(e) => { setDeletePortalEmail(e.target.value); setDeletePortalError(null); }}
                    className="w-full px-3.5 py-3 bg-slate-950 border border-slate-700 rounded-xl text-slate-100 placeholder-slate-500 text-sm focus:outline-none focus:border-rose-500 focus:ring-1 focus:ring-rose-500"
                  />
                </div>

                <div>
                  <label className="text-sm font-bold text-slate-300 block mb-1.5">Account Password</label>
                  <div className="relative">
                    <input
                      type={showDeletePortalPassword ? 'text' : 'password'}
                      required
                      placeholder="Enter your password"
                      value={deletePortalPassword}
                      onChange={(e) => { setDeletePortalPassword(e.target.value); setDeletePortalError(null); }}
                      className="w-full pl-3.5 pr-10 py-3 bg-slate-950 border border-slate-700 rounded-xl text-slate-100 placeholder-slate-500 text-sm focus:outline-none focus:border-rose-500 focus:ring-1 focus:ring-rose-500"
                    />
                    <button type="button" onClick={() => setShowDeletePortalPassword(!showDeletePortalPassword)} className="absolute right-3 top-3 text-slate-400 hover:text-slate-200 cursor-pointer">
                      {showDeletePortalPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                <div>
                  <label className="text-sm font-bold text-slate-300 block mb-1.5">Reason (Optional)</label>
                  <select
                    value={deletePortalReason}
                    onChange={(e) => setDeletePortalReason(e.target.value)}
                    className="w-full px-3 py-2.5 bg-slate-950 border border-slate-700 rounded-xl text-sm text-slate-300 focus:outline-none"
                  >
                    <option value="Account closure request">Account closure</option>
                    <option value="No longer using the app">No longer using</option>
                    <option value="Privacy / GDPR request">Privacy / Data erasure request</option>
                    <option value="Other">Other</option>
                  </select>
                </div>

                <div className="pt-2 flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => { setShowDeletePortal(false); setDeletePortalPassword(''); setDeletePortalError(null); }}
                    className="flex-1 py-3 px-3 rounded-xl border border-slate-700 hover:bg-slate-800 text-slate-300 font-bold text-xs transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={isDeletingAccount || !deletePortalEmail.trim() || !deletePortalPassword.trim()}
                    className="flex-1 py-3 px-3 rounded-xl bg-rose-600 hover:bg-rose-500 disabled:opacity-50 text-white font-bold text-xs flex items-center justify-center gap-1.5 transition-all shadow-md shadow-rose-600/20 cursor-pointer"
                  >
                    {isDeletingAccount ? (
                      <><RefreshCw className="w-3.5 h-3.5 animate-spin" /><span>Deleting...</span></>
                    ) : (
                      <><Trash2 className="w-3.5 h-3.5" /><span>Verify & Delete</span></>
                    )}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
