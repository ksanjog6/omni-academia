import React, { useState } from 'react';
import { 
  ShieldAlert, 
  Trash2, 
  User, 
  Mail, 
  ShieldCheck, 
  AlertTriangle, 
  X, 
  Lock, 
  RefreshCw, 
  CheckCircle2, 
  Eye,
  EyeOff
} from 'lucide-react';

interface AccountSettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentUser: {
    id: string;
    name: string;
    email: string;
    role: 'TEACHER' | 'ADMIN' | 'PARENT';
  };
  onAccountDeleted: () => void;
  toast: (msg: string, type?: 'info' | 'success' | 'error') => void;
}

export default function AccountSettingsModal({
  isOpen,
  onClose,
  currentUser,
  onAccountDeleted,
  toast
}: AccountSettingsModalProps) {
  const [confirmEmail, setConfirmEmail] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [deletionReason, setDeletionReason] = useState('No longer using the platform');
  const [isDeleting, setIsDeleting] = useState(false);
  const [showConfirmStep, setShowConfirmStep] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  if (!isOpen) return null;

  const isEmailMatch = confirmEmail.trim().toLowerCase() === currentUser.email.trim().toLowerCase();
  const isFormValid = isEmailMatch && confirmPassword.trim().length > 0;

  const handleDeleteAccount = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    if (!isEmailMatch) {
      toast('Please enter your exact email address to confirm deletion.', 'error');
      return;
    }

    if (!confirmPassword.trim()) {
      setErrorMessage('Please enter your account password to verify ownership.');
      toast('Please enter your account password to verify ownership.', 'error');
      return;
    }

    setIsDeleting(true);

    try {
      const res = await fetch('/api/auth/delete-account', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: currentUser.email,
          password: confirmPassword.trim(),
          userId: currentUser.id,
          reason: deletionReason
        })
      });

      const data = await res.json().catch(() => ({}));

      if (!res.ok || !data.success) {
        const errorText = data.error || 'Failed to delete account. Please check your password and try again.';
        setErrorMessage(errorText);
        throw new Error(errorText);
      }

      toast('Your account and all associated personal data have been permanently deleted.', 'success');
      onClose();
      onAccountDeleted();
    } catch (err: any) {
      console.error('Account deletion error:', err);
      toast(err.message || 'Error occurred while deleting account.', 'error');
      setIsDeleting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-xs animate-in fade-in duration-200">
      <div className="w-full max-w-lg bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden flex flex-col">
        {/* Header */}
        <div className="p-5 border-b border-slate-100 flex items-center justify-between bg-slate-50/80">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-slate-200 text-slate-700 flex items-center justify-center font-bold">
              <User className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-black text-slate-900">Account & Privacy Settings</h2>
              <p className="text-xs text-slate-500">Manage your profile and data privacy preferences</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-lg hover:bg-slate-200/80 text-slate-400 hover:text-slate-700 flex items-center justify-center cursor-pointer transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body Content */}
        <div className="p-6 space-y-5 overflow-y-auto max-h-[75vh]">
          {/* Account Profile Card */}
          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Profile Information</span>
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800 border border-emerald-200">
                <CheckCircle2 className="w-3 h-3" />
                <span>Verified Account</span>
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div>
                <span className="text-slate-400 block text-[10px] uppercase font-bold">Full Name</span>
                <span className="font-bold text-slate-800">{currentUser.name}</span>
              </div>
              <div>
                <span className="text-slate-400 block text-[10px] uppercase font-bold">Registered Role</span>
                <span className="font-bold text-indigo-700 uppercase">{currentUser.role}</span>
              </div>
              <div className="sm:col-span-2">
                <span className="text-slate-400 block text-[10px] uppercase font-bold">Email Address</span>
                <span className="font-mono text-slate-700 font-medium">{currentUser.email}</span>
              </div>
            </div>
          </div>

          {/* Data Safety & Policy Disclosures */}
          <div className="p-4 rounded-xl bg-indigo-50/60 border border-indigo-100 text-xs text-indigo-900 space-y-2">
            <div className="flex items-center gap-2 font-bold text-indigo-950">
              <ShieldCheck className="w-4 h-4 text-indigo-600" />
              <span>Google Play Data Safety & Privacy Compliance</span>
            </div>
            <p className="text-indigo-800/80 leading-relaxed text-[11px]">
              You have full control over your personal data. In compliance with Google Play Store policies and international data protection laws, you can permanently erase your profile and records at any time after verifying your account password.
            </p>
          </div>

          {/* Danger Zone: Account Deletion */}
          <div className="p-4 rounded-xl bg-rose-50/80 border border-rose-200 space-y-3.5">
            <div className="flex items-center gap-2 text-rose-800 font-bold text-sm">
              <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0" />
              <span>Permanent Account & Data Deletion</span>
            </div>

            <p className="text-xs text-rose-900/80 leading-relaxed">
              Deleting your account is <strong>permanent and irreversible</strong>. The following data will be immediately purged:
            </p>

            <ul className="text-[11px] text-rose-800 space-y-1 list-disc pl-4">
              <li>Your login credentials and verified authentication records.</li>
              <li>Personal identity profiles and role permissions.</li>
              <li>Associated leave applications, feedback logs, and attendance records.</li>
              <li>All active session tokens and cached device data.</li>
            </ul>

            {!showConfirmStep ? (
              <div className="pt-2">
                <button
                  type="button"
                  onClick={() => {
                    setShowConfirmStep(true);
                    setErrorMessage(null);
                  }}
                  className="w-full py-2.5 px-4 rounded-xl bg-rose-600 hover:bg-rose-700 active:bg-rose-800 text-white font-bold text-xs flex items-center justify-center gap-2 shadow-xs transition-colors cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                  <span>Initiate Account Deletion</span>
                </button>
              </div>
            ) : (
              <form onSubmit={handleDeleteAccount} className="space-y-3 pt-2 border-t border-rose-200">
                {errorMessage && (
                  <div className="p-2.5 rounded-lg bg-rose-100 border border-rose-300 text-rose-800 text-xs font-medium flex items-start gap-2 animate-in fade-in">
                    <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                    <span>{errorMessage}</span>
                  </div>
                )}

                <div className="space-y-1">
                  <label className="block text-[11px] font-bold text-rose-950 uppercase tracking-wide">
                    1. Confirm Your Registered Email:
                  </label>
                  <p className="text-[10px] text-rose-700 font-mono select-all font-bold">
                    {currentUser.email}
                  </p>
                  <input
                    type="email"
                    required
                    placeholder="Enter your email to confirm"
                    value={confirmEmail}
                    onChange={(e) => {
                      setConfirmEmail(e.target.value);
                      setErrorMessage(null);
                    }}
                    className="w-full py-2 px-3 bg-white border border-rose-300 rounded-lg text-xs font-mono text-slate-800 focus:outline-none focus:border-rose-500 focus:ring-1 focus:ring-rose-500"
                  />
                </div>

                <div className="space-y-1">
                  <label className="block text-[11px] font-bold text-rose-950 uppercase tracking-wide">
                    2. Verify Account Password:
                  </label>
                  <div className="relative">
                    <input
                      type={showPassword ? 'text' : 'password'}
                      required
                      placeholder="Enter your password to verify ownership"
                      value={confirmPassword}
                      onChange={(e) => {
                        setConfirmPassword(e.target.value);
                        setErrorMessage(null);
                      }}
                      className="w-full py-2 pl-3 pr-9 bg-white border border-rose-300 rounded-lg text-xs text-slate-800 focus:outline-none focus:border-rose-500 focus:ring-1 focus:ring-rose-500"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-2.5 top-2 text-slate-400 hover:text-slate-600 cursor-pointer"
                    >
                      {showPassword ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                    </button>
                  </div>
                  <p className="text-[10px] text-slate-500">
                    Required to ensure only you can authorize deleting your account.
                  </p>
                </div>

                <div className="space-y-1">
                  <label className="block text-[10px] font-bold text-slate-600">
                    Reason for leaving (Optional):
                  </label>
                  <select
                    value={deletionReason}
                    onChange={(e) => setDeletionReason(e.target.value)}
                    className="w-full py-1.5 px-2.5 bg-white border border-slate-200 rounded-lg text-xs text-slate-700 focus:outline-none"
                  >
                    <option value="No longer using the platform">No longer using the platform</option>
                    <option value="Switching to another school system">Switching to another school system</option>
                    <option value="Privacy / Data concerns">Privacy / Data concerns</option>
                    <option value="Testing / Demo account removal">Testing / Demo account removal</option>
                    <option value="Other">Other</option>
                  </select>
                </div>

                <div className="flex items-center gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => {
                      setShowConfirmStep(false);
                      setConfirmEmail('');
                      setConfirmPassword('');
                      setErrorMessage(null);
                    }}
                    className="flex-1 py-2 px-3 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 font-bold text-xs cursor-pointer transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={!isFormValid || isDeleting}
                    className={`flex-1 py-2 px-3 rounded-lg font-bold text-xs flex items-center justify-center gap-1.5 text-white transition-all cursor-pointer ${
                      isFormValid && !isDeleting
                        ? 'bg-rose-700 hover:bg-rose-800 shadow-sm'
                        : 'bg-slate-300 cursor-not-allowed text-slate-500'
                    }`}
                  >
                    {isDeleting ? (
                      <>
                        <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                        <span>Purging Data...</span>
                      </>
                    ) : (
                      <>
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>Verify & Delete</span>
                      </>
                    )}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-slate-100 bg-slate-50 flex items-center justify-between text-xs text-slate-500">
          <span>OmniAcademia v2.4 (Play Store Ready)</span>
          <button
            type="button"
            onClick={onClose}
            className="font-bold text-slate-700 hover:text-slate-900 cursor-pointer"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
