"use client";

import { useState } from "react";
import {
  User,
  Lock,
  Bell,
  Settings2,
  Save,
  Camera,
  ShieldCheck,
  Trash2,
  Loader2,
  CheckCircle2,
} from "lucide-react";

type SettingsTab = "profile" | "security" | "notifications" | "preferences";

export default function SettingsPage() {
  const [activeTab, setActiveTab] = useState<SettingsTab>("profile");
  const [isSaving, setIsSaving] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);

  const [profile, setProfile] = useState({
    name: "Hazrat Usman",
    email: "usman@example.com",
    username: "usman",
    bio: "Video creator and content editor.",
  });

  const [notifications, setNotifications] = useState({
    email: true,
    processing: true,
    marketing: false,
    updates: true,
  });

  const [preferences, setPreferences] = useState({
    language: "English",
    timezone: "Asia/Karachi",
    theme: "Light",
  });

  const tabs = [
    { id: "profile", label: "Profile", icon: User },
    { id: "security", label: "Security", icon: Lock },
    { id: "notifications", label: "Notifications", icon: Bell },
    { id: "preferences", label: "Preferences", icon: Settings2 },
  ] as const;

  const handleSave = () => {
    setIsSaving(true);
    setTimeout(() => {
      setIsSaving(false);
      setShowSuccess(true);
      setTimeout(() => setShowSuccess(false), 3000);
    }, 1000);
  };

  const toggleNotification = (key: keyof typeof notifications) => {
    setNotifications((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  return (
    <div className="min-h-screen bg-slate-50/50 pb-20">
      <div className="mx-auto max-w-5xl px-4 py-8 md:px-8">
        
        {/* Page Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold tracking-tight text-slate-900">Settings</h1>
          <p className="mt-2 text-sm text-slate-500">
            Manage your account settings and set e-mail preferences.
          </p>
        </div>

        <div className="flex flex-col gap-8 lg:flex-row">
          
          {/* Sidebar Navigation (Now a modern pill-style tab list on mobile, sidebar on desktop) */}
          <aside className="w-full shrink-0 lg:w-64">
            <nav className="flex flex-row space-x-1 overflow-x-auto lg:flex-col lg:space-x-0 lg:space-y-1">
              {tabs.map((tab) => {
                const Icon = tab.icon;
                const isActive = activeTab === tab.id;

                return (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={`flex shrink-0 items-center gap-3 rounded-xl px-4 py-2.5 text-sm font-medium transition-all duration-200 ${
                      isActive
                        ? "bg-white text-violet-700 shadow-sm ring-1 ring-slate-200"
                        : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                    }`}
                  >
                    <Icon size={18} className={isActive ? "text-violet-600" : "text-slate-400"} />
                    {tab.label}
                  </button>
                );
              })}
            </nav>
          </aside>

          {/* Main Content Area */}
          <main className="flex-1 min-w-0">
            <div className="rounded-2xl border border-slate-200 bg-white shadow-sm overflow-hidden">
              
              {/* Content Header */}
              <div className="border-b border-slate-100 px-6 py-5 sm:px-8">
                <h2 className="text-xl font-semibold text-slate-900">
                  {tabs.find((t) => t.id === activeTab)?.label}
                </h2>
                <p className="mt-1 text-sm text-slate-500">
                  {activeTab === "profile" && "Update your personal information and public profile."}
                  {activeTab === "security" && "Manage your password and account security."}
                  {activeTab === "notifications" && "Choose what you want to be notified about."}
                  {activeTab === "preferences" && "Customize your application experience."}
                </p>
              </div>

              {/* Success Message */}
              {showSuccess && (
                <div className="mx-6 mt-6 flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-700 sm:mx-8">
                  <CheckCircle2 className="h-5 w-5" />
                  Settings saved successfully!
                </div>
              )}

              {/* Content Body */}
              <div className="p-6 sm:p-8">
                
                {/* PROFILE TAB */}
                {activeTab === "profile" && (
                  <div className="space-y-8 animate-in fade-in duration-200">
                    {/* Avatar Section */}
                    <div className="flex items-center gap-5">
                      <div className="relative flex h-20 w-20 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-violet-500 to-blue-500 text-2xl font-bold text-white shadow-lg shadow-violet-500/20">
                        {profile.name.charAt(0)}
                        <button className="absolute -bottom-1 -right-1 flex h-7 w-7 items-center justify-center rounded-full border-2 border-white bg-slate-900 text-white transition hover:bg-slate-700">
                          <Camera size={14} />
                        </button>
                      </div>
                      <div>
                        <h3 className="text-sm font-medium text-slate-900">Profile Photo</h3>
                        <p className="mt-1 text-xs text-slate-500">JPG, GIF or PNG. Max size of 2MB.</p>
                        <button className="mt-3 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 shadow-sm transition hover:bg-slate-50">
                          Change Photo
                        </button>
                      </div>
                    </div>

                    <hr className="border-slate-100" />

                    {/* Form Fields */}
                    <div className="grid gap-6 sm:grid-cols-2">
                      <div>
                        <label className="mb-2 block text-sm font-medium text-slate-700">Full Name</label>
                        <input
                          value={profile.name}
                          onChange={(e) => setProfile({ ...profile, name: e.target.value })}
                          className="w-full rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm text-slate-900 outline-none transition focus:border-violet-500 focus:ring-2 focus:ring-violet-500/15"
                        />
                      </div>
                      <div>
                        <label className="mb-2 block text-sm font-medium text-slate-700">Username</label>
                        <div className="flex rounded-xl border border-slate-200 bg-white focus-within:border-violet-500 focus-within:ring-2 focus-within:ring-violet-500/15">
                          <span className="flex items-center border-r border-slate-200 bg-slate-50 px-3 text-sm text-slate-500 rounded-l-xl">
                            clipcard.com/
                          </span>
                          <input
                            value={profile.username}
                            onChange={(e) => setProfile({ ...profile, username: e.target.value })}
                            className="w-full rounded-r-xl bg-transparent px-3 py-2.5 text-sm text-slate-900 outline-none"
                          />
                        </div>
                      </div>
                      <div className="sm:col-span-2">
                        <label className="mb-2 block text-sm font-medium text-slate-700">Email Address</label>
                        <input
                          type="email"
                          value={profile.email}
                          onChange={(e) => setProfile({ ...profile, email: e.target.value })}
                          className="w-full rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm text-slate-900 outline-none transition focus:border-violet-500 focus:ring-2 focus:ring-violet-500/15"
                        />
                      </div>
                      <div className="sm:col-span-2">
                        <label className="mb-2 block text-sm font-medium text-slate-700">Bio</label>
                        <textarea
                          rows={3}
                          value={profile.bio}
                          onChange={(e) => setProfile({ ...profile, bio: e.target.value })}
                          className="w-full resize-none rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm text-slate-900 outline-none transition focus:border-violet-500 focus:ring-2 focus:ring-violet-500/15"
                        />
                        <p className="mt-2 text-xs text-slate-500">Brief description for your profile. URLs are hyperlinked.</p>
                      </div>
                    </div>
                  </div>
                )}

                {/* SECURITY TAB */}
                {activeTab === "security" && (
                  <div className="space-y-8 animate-in fade-in duration-200">
                    <div className="flex items-start gap-4 rounded-xl border border-emerald-200 bg-emerald-50 p-5">
                      <ShieldCheck className="mt-0.5 text-emerald-600" size={24} />
                      <div>
                        <p className="font-medium text-emerald-900">Account Security</p>
                        <p className="mt-1 text-sm text-emerald-700">
                          Your account is protected. We recommend changing your password every 90 days.
                        </p>
                      </div>
                    </div>

                    <div className="max-w-md space-y-5">
                      {["Current Password", "New Password", "Confirm New Password"].map((label) => (
                        <div key={label}>
                          <label className="mb-2 block text-sm font-medium text-slate-700">{label}</label>
                          <input
                            type="password"
                            placeholder="••••••••"
                            className="w-full rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-violet-500 focus:ring-2 focus:ring-violet-500/15"
                          />
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* NOTIFICATIONS TAB */}
                {activeTab === "notifications" && (
                  <div className="space-y-6 animate-in fade-in duration-200">
                    {[
                      { key: "email" as const, title: "Email Notifications", description: "Receive important account notifications." },
                      { key: "processing" as const, title: "Processing Updates", description: "Get notified when your videos are processed." },
                      { key: "updates" as const, title: "Product Updates", description: "Receive new features and product announcements." },
                      { key: "marketing" as const, title: "Marketing Emails", description: "Receive offers, promotions and special deals." },
                    ].map((item) => (
                      <div key={item.key} className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 pb-6 last:border-0 last:pb-0">
                        <div>
                          <p className="font-medium text-slate-900">{item.title}</p>
                          <p className="mt-1 text-sm text-slate-500">{item.description}</p>
                        </div>
                        <button
                          type="button"
                          role="switch"
                          aria-checked={notifications[item.key]}
                          onClick={() => toggleNotification(item.key)}
                          className={`relative h-6 w-11 shrink-0 rounded-full transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500 focus-visible:ring-offset-2 ${
                            notifications[item.key] ? "bg-violet-600" : "bg-slate-200"
                          }`}
                        >
                          <span className={`absolute top-1 h-4 w-4 rounded-full bg-white shadow-sm transition-transform duration-200 ${notifications[item.key] ? "translate-x-6" : "translate-x-1"}`} />
                        </button>
                      </div>
                    ))}
                  </div>
                )}

                {/* PREFERENCES TAB */}
                {activeTab === "preferences" && (
                  <div className="space-y-8 animate-in fade-in duration-200">
                    <div className="grid gap-6 sm:grid-cols-2">
                      <div>
                        <label className="mb-2 block text-sm font-medium text-slate-700">Language</label>
                        <select
                          value={preferences.language}
                          onChange={(e) => setPreferences({ ...preferences, language: e.target.value })}
                          className="w-full rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm text-slate-900 outline-none transition focus:border-violet-500 focus:ring-2 focus:ring-violet-500/15"
                        >
                          <option>English</option>
                          <option>Urdu</option>
                        </select>
                      </div>
                      <div>
                        <label className="mb-2 block text-sm font-medium text-slate-700">Timezone</label>
                        <select
                          value={preferences.timezone}
                          onChange={(e) => setPreferences({ ...preferences, timezone: e.target.value })}
                          className="w-full rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm text-slate-900 outline-none transition focus:border-violet-500 focus:ring-2 focus:ring-violet-500/15"
                        >
                          <option value="Asia/Karachi">Pakistan (Asia/Karachi)</option>
                          <option value="UTC">UTC</option>
                          <option value="Europe/London">London</option>
                          <option value="America/New_York">New York</option>
                        </select>
                      </div>
                      <div className="sm:col-span-2">
                        <label className="mb-2 block text-sm font-medium text-slate-700">Appearance</label>
                        <select
                          value={preferences.theme}
                          onChange={(e) => setPreferences({ ...preferences, theme: e.target.value })}
                          className="w-full rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm text-slate-900 outline-none transition focus:border-violet-500 focus:ring-2 focus:ring-violet-500/15"
                        >
                          <option>Light</option>
                          <option>Dark</option>
                          <option>System</option>
                        </select>
                      </div>
                    </div>

                    {/* Danger Zone */}
                    <div className="mt-10 rounded-2xl border border-red-200 bg-red-50 p-6">
                      <div className="flex items-center gap-2 text-red-700">
                        <Trash2 size={20} />
                        <h3 className="font-semibold">Danger Zone</h3>
                      </div>
                      <p className="mt-2 text-sm text-red-600/80">
                        Account deletion is permanent and removes all your projects, videos, and account data. This action cannot be undone.
                      </p>
                      <button
                        onClick={() => alert("Account deletion requires backend integration.")}
                        className="mt-4 rounded-xl border border-red-300 bg-white px-4 py-2 text-sm font-medium text-red-600 shadow-sm transition hover:bg-red-100"
                      >
                        Delete Account
                      </button>
                    </div>
                  </div>
                )}
              </div>

              {/* Sticky Footer for Actions */}
              <div className="flex items-center justify-end border-t border-slate-100 bg-slate-50/50 px-6 py-4 sm:px-8">
                <button
                  onClick={handleSave}
                  disabled={isSaving}
                  className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-blue-600 px-6 py-2.5 text-sm font-semibold text-white shadow-lg shadow-violet-600/25 transition-all hover:-translate-y-0.5 hover:shadow-violet-500/40 disabled:opacity-70 disabled:hover:translate-y-0"
                >
                  {isSaving ? <Loader2 size={17} className="animate-spin" /> : <Save size={17} />}
                  {isSaving ? "Saving..." : "Save Changes"}
                </button>
              </div>

            </div>
          </main>
        </div>
      </div>
    </div>
  );
}