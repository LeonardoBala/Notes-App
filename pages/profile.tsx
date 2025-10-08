import React from 'react';
import UserProfileComponent from '../components/UserProfile';
import SideBar from '../components/SideBar';

export default function ProfilePage() {
  return (
    <div className="min-h-screen bg-slate-50">
      <SideBar />
      <div className="p-6">
        <div className="max-w-4xl mx-auto">
          <h1 className="text-2xl font-bold mb-6">Profile Settings</h1>
          <UserProfileComponent />
        </div>
      </div>
    </div>
  );
}
