// Examples of what you can do with getUserProfile and user profile data

import React, { useState, useEffect } from 'react';
import { getUserProfile, updateUserProfile, UserProfile } from '../lib/userProfile';
import { useUserProfile } from '../hooks/useUserProfile';
import { supabase } from '../lib/supabaseClient';

// Example 1: Basic profile display
export function BasicProfileDisplay() {
  const [profile, setProfile] = useState<UserProfile | null>(null);

  useEffect(() => {
    getUserProfile().then(setProfile);
  }, []);

  if (!profile) return <div>Loading...</div>;

  return (
    <div>
      <h2>Welcome, {profile.full_name}!</h2>
      <p>Email: {profile.email}</p>
      <p>Member since: {new Date(profile.created_at).toLocaleDateString()}</p>
    </div>
  );
}

// Example 2: Using the custom hook (recommended)
export function ProfileWithHook() {
  const { profile, loading, error, updateProfile } = useUserProfile();

  const handleUpdateName = async () => {
    try {
      await updateProfile({ full_name: 'New Name' });
      alert('Name updated!');
    } catch (error) {
      alert('Failed to update name');
    }
  };

  if (loading) return <div>Loading...</div>;
  if (error) return <div>Error: {error}</div>;
  if (!profile) return <div>No profile found</div>;

  return (
    <div>
      <h2>{profile.full_name}</h2>
      <button onClick={handleUpdateName}>Update Name</button>
    </div>
  );
}

// Example 3: Profile-based conditional rendering
export function ConditionalContent() {
  const { profile, isAuthenticated } = useUserProfile();

  return (
    <div>
      {isAuthenticated ? (
        <div>
          <h1>Welcome back, {profile?.full_name}!</h1>
          <p>You have access to all features.</p>
        </div>
      ) : (
        <div>
          <h1>Please sign in</h1>
          <p>Sign in to access your notes and profile.</p>
        </div>
      )}
    </div>
  );
}

// Example 4: User-specific data fetching
export function UserSpecificNotes() {
  const { profile } = useUserProfile();
  const [userNotes, setUserNotes] = useState([]);

  useEffect(() => {
    if (!profile) return;

    // Fetch notes specific to this user
    const fetchUserNotes = async () => {
      const { data } = await supabase
        .from('notes')
        .select('*')
        .eq('user_id', profile.id); // Assuming notes table has user_id column
      
      setUserNotes(data || []);
    };

    fetchUserNotes();
  }, [profile]);

  return (
    <div>
      <h2>{profile?.full_name}'s Notes</h2>
      <p>You have {userNotes.length} notes</p>
    </div>
  );
}

// Example 5: Profile settings form
export function ProfileSettings() {
  const { profile, updateProfile } = useUserProfile();
  const [formData, setFormData] = useState({
    full_name: '',
    profile_picture_url: ''
  });

  useEffect(() => {
    if (profile) {
      setFormData({
        full_name: profile.full_name,
        profile_picture_url: profile.profile_picture_url || ''
      });
    }
  }, [profile]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await updateProfile(formData);
      alert('Profile updated successfully!');
    } catch (error) {
      alert('Failed to update profile');
    }
  };

  if (!profile) return <div>Loading...</div>;

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label>Full Name:</label>
        <input
          type="text"
          value={formData.full_name}
          onChange={(e) => setFormData({...formData, full_name: e.target.value})}
          className="border p-2 rounded"
        />
      </div>
      
      <div>
        <label>Profile Picture URL:</label>
        <input
          type="url"
          value={formData.profile_picture_url}
          onChange={(e) => setFormData({...formData, profile_picture_url: e.target.value})}
          className="border p-2 rounded"
        />
      </div>

      <button type="submit" className="bg-blue-500 text-white p-2 rounded">
        Update Profile
      </button>
    </form>
  );
}

// Example 6: User statistics
export function UserStats() {
  const { profile } = useUserProfile();
  const [stats, setStats] = useState({
    totalNotes: 0,
    notesThisMonth: 0,
    favoritePokemon: ''
  });

  useEffect(() => {
    if (!profile) return;

    const fetchStats = async () => {
      // Get total notes count
      const { count: totalNotes } = await supabase
        .from('notes')
        .select('*', { count: 'exact', head: true })
        .eq('user_id', profile.id);

      // Get notes created this month
      const thisMonth = new Date();
      thisMonth.setDate(1);
      const { count: notesThisMonth } = await supabase
        .from('notes')
        .select('*', { count: 'exact', head: true })
        .eq('user_id', profile.id)
        .gte('created_at', thisMonth.toISOString());

      setStats({
        totalNotes: totalNotes || 0,
        notesThisMonth: notesThisMonth || 0,
        favoritePokemon: 'Pikachu' // You could calculate this from notes data
      });
    };

    fetchStats();
  }, [profile]);

  if (!profile) return <div>Loading...</div>;

  return (
    <div className="grid grid-cols-3 gap-4">
      <div className="bg-blue-100 p-4 rounded">
        <h3>Total Notes</h3>
        <p className="text-2xl font-bold">{stats.totalNotes}</p>
      </div>
      <div className="bg-green-100 p-4 rounded">
        <h3>This Month</h3>
        <p className="text-2xl font-bold">{stats.notesThisMonth}</p>
      </div>
      <div className="bg-yellow-100 p-4 rounded">
        <h3>Favorite Pokemon</h3>
        <p className="text-lg font-bold">{stats.favoritePokemon}</p>
      </div>
    </div>
  );
}

// Example 7: Authentication status indicator
export function AuthStatus() {
  const { isAuthenticated, profile, loading } = useUserProfile();

  if (loading) return <div className="text-gray-500">Checking auth...</div>;

  return (
    <div className={`p-2 rounded ${isAuthenticated ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
      {isAuthenticated ? (
        <span>✅ Signed in as {profile?.full_name}</span>
      ) : (
        <span>❌ Not signed in</span>
      )}
    </div>
  );
}
