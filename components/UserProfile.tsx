import React, { useState, useEffect } from 'react';
import { getUserProfile, updateUserProfile, UserProfile } from '../lib/userProfile';
import { supabase } from '../lib/supabaseClient';
import ImageUpload from './ImageUpload';
import { uploadProfileImage, deleteProfileImage } from '../lib/imageUpload';

export default function UserProfileComponent() {
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [formData, setFormData] = useState({
    full_name: '',
    profile_picture_url: ''
  });
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    loadProfile();
  }, []);

  const loadProfile = async () => {
    try {
      const userProfile = await getUserProfile();
      setProfile(userProfile);
      if (userProfile) {
        setFormData({
          full_name: userProfile.full_name,
          profile_picture_url: userProfile.profile_picture_url || ''
        });
      }
    } catch (error) {
      console.error('Error loading profile:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleImageSelect = (file: File) => {
    setSelectedFile(file);
  };

  const handleImageRemove = () => {
    setSelectedFile(null);
    setFormData({ ...formData, profile_picture_url: '' });
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!profile) return;

    try {
      setUploading(true);
      let imageUrl = formData.profile_picture_url;

      // Upload new image if selected
      if (selectedFile) {
        const uploadResult = await uploadProfileImage(selectedFile, profile.id);
        if (uploadResult.error) {
          alert(`Upload failed: ${uploadResult.error}`);
          setUploading(false);
          return;
        }
        imageUrl = uploadResult.url;
      }

      const updatedProfile = await updateUserProfile({
        full_name: formData.full_name,
        profile_picture_url: imageUrl || null
      });
      
      setProfile(updatedProfile);
      setEditing(false);
      setSelectedFile(null);
    } catch (error) {
      console.error('Error updating profile:', error);
      alert('Failed to update profile');
    } finally {
      setUploading(false);
    }
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
    setProfile(null);
  };

  if (loading) {
    return <div className="p-4">Loading profile...</div>;
  }

  if (!profile) {
    return (
      <div className="p-4 bg-red-50 border border-red-200 rounded-lg">
        <p className="text-red-700">No profile found. Please sign up or log in.</p>
      </div>
    );
  }

  return (
    <div className="max-w-md mx-auto bg-white rounded-lg shadow-md p-6">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-xl font-bold">User Profile</h2>
        <button
          onClick={handleLogout}
          className="text-red-600 hover:text-red-800 text-sm"
        >
          Logout
        </button>
      </div>

      {editing ? (
        <form onSubmit={handleSave} className="space-y-6">
          {/* Profile Picture Upload */}
          <div className="flex flex-col items-center">
            <label className="block text-sm font-medium text-gray-700 mb-3">
              Profile Picture
            </label>
            <ImageUpload
              currentImageUrl={formData.profile_picture_url}
              onImageSelect={handleImageSelect}
              onImageRemove={handleImageRemove}
              className="mb-4"
            />
            <p className="text-xs text-gray-500 text-center">
              Click or drag to upload. Max 5MB. JPG, PNG, GIF supported.
            </p>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Full Name
            </label>
            <input
              type="text"
              value={formData.full_name}
              onChange={(e) => setFormData({...formData, full_name: e.target.value})}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              required
            />
          </div>

          <div className="flex gap-2">
            <button
              type="submit"
              disabled={uploading}
              className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {uploading ? 'Uploading...' : 'Save'}
            </button>
            <button
              type="button"
              onClick={() => setEditing(false)}
              className="px-4 py-2 bg-gray-300 text-gray-700 rounded-md hover:bg-gray-400"
            >
              Cancel
            </button>
          </div>
        </form>
      ) : (
        <div className="space-y-4">
          <div className="flex items-center space-x-4">
            {profile.profile_picture_url ? (
              <img
                src={profile.profile_picture_url}
                alt="Profile"
                className="w-16 h-16 rounded-full object-cover"
              />
            ) : (
              <div className="w-16 h-16 bg-gray-300 rounded-full flex items-center justify-center">
                <span className="text-gray-600 text-xl">
                  {profile.full_name.charAt(0).toUpperCase()}
                </span>
              </div>
            )}
            <div>
              <h3 className="text-lg font-semibold">{profile.full_name}</h3>
              <p className="text-gray-600">{profile.email}</p>
            </div>
          </div>

          <div className="text-sm text-gray-500">
            <p>Member since: {new Date(profile.created_at).toLocaleDateString()}</p>
            <p>Status: {profile.is_active ? 'Active' : 'Inactive'}</p>
          </div>

          <button
            onClick={() => setEditing(true)}
            className="w-full px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
          >
            Edit Profile
          </button>
        </div>
      )}
    </div>
  );
}
