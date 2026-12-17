import React, { useEffect, useState } from 'react';
import { ShieldCheck, UserCheck } from 'lucide-react';
import { PageHeader } from '../../components/common/PageHeader';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { authService } from '../../services/authService';
import { CURRENCY_OPTIONS } from '../../utils/constants';
import { formatDate } from '../../utils/formatters';

export function ProfilePage() {
  const { user, updateUser } = useAuth();
  const { showToast } = useToast();

  const [profileForm, setProfileForm] = useState({
    name: user?.name || '',
    currency: user?.currency || 'INR',
    monthlyIncomeTarget: user?.monthlyIncomeTarget ?? '',
  });
  const [profileErrors, setProfileErrors] = useState({});
  const [savingProfile, setSavingProfile] = useState(false);

  useEffect(() => {
    if (user) {
      setProfileForm({
        name: user.name || '',
        currency: user.currency || 'INR',
        monthlyIncomeTarget: user.monthlyIncomeTarget ?? '',
      });
    }
  }, [user]);

  const [pwForm, setPwForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });
  const [pwErrors, setPwErrors] = useState({});
  const [savingPw, setSavingPw] = useState(false);

  const handleProfileSave = async (e) => {
    e.preventDefault();
    const errs = {};
    if (!profileForm.name.trim() || profileForm.name.trim().length < 2) {
      errs.name = 'Name must be at least 2 characters.';
    }
    if (
      profileForm.monthlyIncomeTarget !== '' &&
      Number(profileForm.monthlyIncomeTarget) < 0
    ) {
      errs.monthlyIncomeTarget = 'Monthly target cannot be negative.';
    }
    setProfileErrors(errs);
    if (Object.keys(errs).length) return;

    setSavingProfile(true);
    try {
      const res = await authService.updateProfile({
        name: profileForm.name.trim(),
        currency: profileForm.currency,
        monthlyIncomeTarget:
          profileForm.monthlyIncomeTarget === ''
            ? 0
            : Number(profileForm.monthlyIncomeTarget),
      });
      updateUser(res.user);
      showToast('Profile settings updated.', 'success');
    } catch (err) {
      showToast(err.friendlyMessage || 'Could not update profile.', 'error');
    } finally {
      setSavingProfile(false);
    }
  };

  const handlePasswordSave = async (e) => {
    e.preventDefault();
    const errs = {};
    if (!pwForm.currentPassword) {
      errs.currentPassword = 'Enter your current password.';
    }
    if (!pwForm.newPassword || pwForm.newPassword.length < 6) {
      errs.newPassword = 'New password must be at least 6 characters.';
    }
    if (pwForm.newPassword !== pwForm.confirmPassword) {
      errs.confirmPassword = 'Passwords do not match.';
    }
    setPwErrors(errs);
    if (Object.keys(errs).length) return;

    setSavingPw(true);
    try {
      await authService.changePassword({
        currentPassword: pwForm.currentPassword,
        newPassword: pwForm.newPassword,
      });
      setPwForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
      showToast('Password updated successfully.', 'success');
    } catch (err) {
      showToast(err.friendlyMessage || 'Could not update password.', 'error');
    } finally {
      setSavingPw(false);
    }
  };

  return (
    <>
      <PageHeader
        eyebrow="Account Module"
        title="Profile & Settings"
        subtitle="Manage your personal preferences, display currency, and security credentials."
      />

      <div className="row g-4">
        <div className="col-lg-7">
          <div className="ff-card">
            <div className="ff-card-header">
              <div className="d-flex align-items-center gap-2">
                <UserCheck size={18} style={{ color: 'var(--ff-primary)' }} />
                <h6 className="mb-0 fw-semibold">Personal Details &amp; Preferences</h6>
              </div>
              <span className="text-muted" style={{ fontSize: '0.8rem' }}>
                Member since {formatDate(user?.createdAt)}
              </span>
            </div>
            <div className="ff-card-body">
              <form onSubmit={handleProfileSave} noValidate>
                <div className="mb-3">
                  <label htmlFor="prof-name" className="form-label">
                    Full name
                  </label>
                  <input
                    id="prof-name"
                    type="text"
                    className={`form-control ${profileErrors.name ? 'is-invalid' : ''}`}
                    value={profileForm.name}
                    onChange={(e) => setProfileForm({ ...profileForm, name: e.target.value })}
                  />
                  {profileErrors.name && (
                    <div className="invalid-feedback">{profileErrors.name}</div>
                  )}
                </div>

                <div className="mb-3">
                  <label htmlFor="prof-email" className="form-label">
                    Email address
                  </label>
                  <input
                    id="prof-email"
                    type="email"
                    className="form-control"
                    value={user?.email || ''}
                    disabled
                    readOnly
                  />
                </div>

                <div className="row g-3 mb-4">
                  <div className="col-sm-6">
                    <label htmlFor="prof-currency" className="form-label">
                      Display currency
                    </label>
                    <select
                      id="prof-currency"
                      className="form-select"
                      value={profileForm.currency}
                      onChange={(e) =>
                        setProfileForm({ ...profileForm, currency: e.target.value })
                      }
                    >
                      {CURRENCY_OPTIONS.map((opt) => (
                        <option key={opt.code} value={opt.code}>
                          {opt.label}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="col-sm-6">
                    <label htmlFor="prof-target" className="form-label">
                      Monthly income target (optional)
                    </label>
                    <input
                      id="prof-target"
                      type="number"
                      min="0"
                      step="100"
                      className={`form-control ${
                        profileErrors.monthlyIncomeTarget ? 'is-invalid' : ''
                      }`}
                      placeholder="e.g. 25000"
                      value={profileForm.monthlyIncomeTarget}
                      onChange={(e) =>
                        setProfileForm({
                          ...profileForm,
                          monthlyIncomeTarget: e.target.value,
                        })
                      }
                    />
                    {profileErrors.monthlyIncomeTarget && (
                      <div className="invalid-feedback">
                        {profileErrors.monthlyIncomeTarget}
                      </div>
                    )}
                  </div>
                </div>

                <button type="submit" className="btn btn-ff-primary" disabled={savingProfile}>
                  {savingProfile ? 'Saving changes...' : 'Save profile changes'}
                </button>
              </form>
            </div>
          </div>
        </div>

        <div className="col-lg-5">
          <div className="ff-card">
            <div className="ff-card-header">
              <div className="d-flex align-items-center gap-2">
                <ShieldCheck size={18} style={{ color: 'var(--ff-primary)' }} />
                <h6 className="mb-0 fw-semibold">Security &amp; Password</h6>
              </div>
            </div>
            <div className="ff-card-body">
              <form onSubmit={handlePasswordSave} noValidate>
                <div className="mb-3">
                  <label htmlFor="pw-current" className="form-label">
                    Current password
                  </label>
                  <input
                    id="pw-current"
                    type="password"
                    className={`form-control ${pwErrors.currentPassword ? 'is-invalid' : ''}`}
                    value={pwForm.currentPassword}
                    onChange={(e) =>
                      setPwForm({ ...pwForm, currentPassword: e.target.value })
                    }
                  />
                  {pwErrors.currentPassword && (
                    <div className="invalid-feedback">{pwErrors.currentPassword}</div>
                  )}
                </div>

                <div className="mb-3">
                  <label htmlFor="pw-new" className="form-label">
                    New password
                  </label>
                  <input
                    id="pw-new"
                    type="password"
                    className={`form-control ${pwErrors.newPassword ? 'is-invalid' : ''}`}
                    value={pwForm.newPassword}
                    onChange={(e) => setPwForm({ ...pwForm, newPassword: e.target.value })}
                  />
                  {pwErrors.newPassword && (
                    <div className="invalid-feedback">{pwErrors.newPassword}</div>
                  )}
                </div>

                <div className="mb-4">
                  <label htmlFor="pw-confirm" className="form-label">
                    Confirm new password
                  </label>
                  <input
                    id="pw-confirm"
                    type="password"
                    className={`form-control ${pwErrors.confirmPassword ? 'is-invalid' : ''}`}
                    value={pwForm.confirmPassword}
                    onChange={(e) =>
                      setPwForm({ ...pwForm, confirmPassword: e.target.value })
                    }
                  />
                  {pwErrors.confirmPassword && (
                    <div className="invalid-feedback">{pwErrors.confirmPassword}</div>
                  )}
                </div>

                <button type="submit" className="btn btn-ff-outline w-100" disabled={savingPw}>
                  {savingPw ? 'Updating password...' : 'Update password'}
                </button>
              </form>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
