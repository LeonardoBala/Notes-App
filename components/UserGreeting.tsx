import React from 'react';
import { useUserProfile } from '../hooks/useUserProfile';

export default function UserGreeting() {
  const { profile, loading } = useUserProfile();

  if (loading) {
    return (
      <div className="text-slate-600 text-sm">
        Loading...
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="text-slate-600 text-sm">
        Welcome! Please sign in.
      </div>
    );
  }

  return (
    <div className="flex items-center gap-3">
      {profile.profile_picture_url ? (
        <img
          src={profile.profile_picture_url}
          alt="Profile"
          className="w-8 h-8 rounded-full object-cover"
        />
      ) : (
        <div className="w-8 h-8 bg-slate-300 rounded-full flex items-center justify-center">
          <span className="text-slate-600 text-sm font-medium">
            {profile.full_name.charAt(0).toUpperCase()}
          </span>
        </div>
      )}
      <div>
        <p className="text-slate-700 font-medium">
          Hello, {profile.full_name}!
        </p>
        <p className="text-slate-500 text-xs">
          {profile.email}
        </p>
      </div>
    </div>
  );
}
