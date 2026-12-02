import React from 'react';
import { BriefcaseBusiness, Cpu, FileText, FolderGit2 } from 'lucide-react';

const TABS = [
  { id: 'portofolio', label: 'Portofolio', icon: FolderGit2 },
  { id: 'demo', label: 'StokCerdas Demo', icon: Cpu, badge: 'Live' },
  { id: 'cv', label: 'CV 1 Halaman', icon: FileText },
  { id: 'kp-kit', label: 'KP Command Center', icon: BriefcaseBusiness, badge: 'Sem 6' },
];

export function TopNav({ activeRoute, onNavigate, profile }) {
  return (
    <header className="topbar">
      <div className="topbar-inner">
        <div className="brand-block">
          <div className="brand-mark" aria-hidden="true">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
              <path
                d="M4 5H13.5C15.985 5 18 7.015 18 9.5C18 11.12 17.14 12.54 15.85 13.33C17.42 14.08 18.5 15.68 18.5 17.5C18.5 20.04 16.44 22 13.9 22H4V5Z"
                stroke="currentColor"
                strokeWidth="2"
              />
              <path d="M4 13.5H14.5" stroke="currentColor" strokeWidth="2" />
              <circle cx="20" cy="5" r="2" fill="#4DA3FF" />
            </svg>
          </div>
          <div className="brand-text">
            <span className="brand-name">{profile?.fullName || 'Bagus Adri Nur Faizin'}</span>
            <span className="brand-sub">
              TI FTS UMP · NIM {profile?.nim || '2403040158'}
            </span>
          </div>
        </div>

        <nav className="nav-tabs" aria-label="Navigasi utama">
          {TABS.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeRoute === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                className={`nav-tab ${isActive ? 'is-active' : ''}`}
                aria-current={isActive ? 'page' : undefined}
                onClick={() => onNavigate(tab.id)}
              >
                <Icon size={16} strokeWidth={1.75} aria-hidden="true" />
                <span>{tab.label}</span>
                {tab.badge ? <span className="nav-tab-badge">{tab.badge}</span> : null}
              </button>
            );
          })}
        </nav>
      </div>
    </header>
  );
}
