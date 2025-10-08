# User Profile Guide

## What You Can Do with `getUserProfile()`

The `getUserProfile()` function and related utilities give you powerful ways to manage user data in your notes app. Here's everything you can do:

## 🚀 Quick Start

```typescript
import { getUserProfile } from '../lib/userProfile';

// Get current user's profile
const profile = await getUserProfile();
console.log(profile.full_name); // "John Doe"
console.log(profile.email); // "john@example.com"
```

## 📋 Available Profile Data

```typescript
interface UserProfile {
  id: string;                    // UUID from Supabase Auth
  full_name: string;             // User's display name
  email: string;                 // User's email
  profile_picture_url?: string;  // Optional avatar URL
  is_active: boolean;            // Account status
  notification_preference_id?: number; // Notification settings
  created_at: string;            // When account was created
  updated_at: string;            // Last profile update
}
```

## 🛠️ Common Use Cases

### 1. **Display User Information**
```typescript
// Show personalized greeting
const { profile } = useUserProfile();
return <h1>Welcome back, {profile?.full_name}!</h1>;
```

### 2. **Profile Management**
```typescript
// Update user profile
await updateUserProfile({
  full_name: "New Name",
  profile_picture_url: "https://example.com/avatar.jpg"
});
```

### 3. **Authentication Status**
```typescript
// Check if user is logged in
const { isAuthenticated, profile } = useUserProfile();
if (isAuthenticated) {
  // Show user-specific content
}
```

### 4. **User-Specific Data**
```typescript
// Fetch notes for specific user
const { data: userNotes } = await supabase
  .from('notes')
  .select('*')
  .eq('user_id', profile.id);
```

### 5. **Conditional Rendering**
```typescript
// Show different content based on user status
{isAuthenticated ? (
  <UserDashboard />
) : (
  <LoginPrompt />
)}
```

## 🎯 Practical Examples

### User Dashboard
```typescript
function UserDashboard() {
  const { profile, loading } = useUserProfile();
  
  if (loading) return <div>Loading...</div>;
  if (!profile) return <div>Please sign in</div>;
  
  return (
    <div>
      <h1>Welcome, {profile.full_name}!</h1>
      <img src={profile.profile_picture_url} alt="Avatar" />
      <p>Email: {profile.email}</p>
      <p>Member since: {new Date(profile.created_at).toLocaleDateString()}</p>
    </div>
  );
}
```

### Profile Settings Form
```typescript
function ProfileSettings() {
  const { profile, updateProfile } = useUserProfile();
  const [name, setName] = useState(profile?.full_name || '');
  
  const handleSave = async () => {
    await updateProfile({ full_name: name });
    alert('Profile updated!');
  };
  
  return (
    <form onSubmit={handleSave}>
      <input 
        value={name} 
        onChange={(e) => setName(e.target.value)} 
      />
      <button type="submit">Save</button>
    </form>
  );
}
```

### User Statistics
```typescript
function UserStats() {
  const { profile } = useUserProfile();
  const [noteCount, setNoteCount] = useState(0);
  
  useEffect(() => {
    if (!profile) return;
    
    // Count user's notes
    supabase
      .from('notes')
      .select('*', { count: 'exact', head: true })
      .eq('user_id', profile.id)
      .then(({ count }) => setNoteCount(count || 0));
  }, [profile]);
  
  return <div>You have {noteCount} notes</div>;
}
```

## 🔧 Available Functions

### `getUserProfile()`
- **Returns**: `Promise<UserProfile | null>`
- **Use**: Get current user's profile data
- **Handles**: Authentication check, error handling

### `updateUserProfile(updates)`
- **Parameters**: `Partial<UserProfile>`
- **Returns**: `Promise<UserProfile>`
- **Use**: Update user profile information
- **Example**: `updateUserProfile({ full_name: "New Name" })`

### `createUserProfile(userData)`
- **Parameters**: `{ id, full_name, email, profile_picture_url? }`
- **Returns**: `Promise<UserProfile>`
- **Use**: Create new user profile (usually handled by auth trigger)

## 🎣 Custom Hook: `useUserProfile()`

```typescript
const {
  profile,           // UserProfile | null
  loading,           // boolean
  error,             // string | null
  updateProfile,     // (updates) => Promise<UserProfile>
  refreshProfile,    // () => void
  isAuthenticated    // boolean
} = useUserProfile();
```

### Benefits:
- ✅ Automatic loading states
- ✅ Error handling
- ✅ Real-time auth updates
- ✅ Easy profile updates
- ✅ Authentication status

## 🔐 Database Setup

### 1. Run the Schema
```sql
-- Run database/schema.sql in Supabase SQL Editor
```

### 2. Fix UUID Issues (if needed)
```sql
-- Run database/migration_fix_uuid.sql if you get foreign key errors
```

### 3. Create Auth Trigger
```sql
-- Automatically create user profile on signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger AS $$
BEGIN
  INSERT INTO public.users (id, full_name, email)
  VALUES (new.id, new.raw_user_meta_data->>'full_name', new.email);
  RETURN new;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE PROCEDURE public.handle_new_user();
```

## 🎨 UI Components

### UserGreeting Component
Shows personalized welcome message with avatar.

### UserProfile Component
Full profile management interface with edit capabilities.

### AuthStatus Component
Visual indicator of authentication status.

## 🚨 Error Handling

```typescript
try {
  const profile = await getUserProfile();
  if (!profile) {
    // User not authenticated
    redirectToLogin();
  }
} catch (error) {
  console.error('Profile error:', error);
  // Handle error (show message, retry, etc.)
}
```

## 🔄 Real-time Updates

The `useUserProfile` hook automatically:
- Updates when user signs in/out
- Refreshes profile data
- Handles loading states
- Manages errors

## 📱 Mobile-Friendly

All components are responsive and work great on mobile devices.

## 🎯 Next Steps

1. **Run the database migration** to fix UUID issues
2. **Add the auth trigger** for automatic profile creation
3. **Use the components** in your app
4. **Customize** the profile fields as needed
5. **Add more features** like user preferences, settings, etc.

## 💡 Pro Tips

- Use `isAuthenticated` for conditional rendering
- Always handle loading and error states
- Update profile pictures with image upload
- Add user preferences and settings
- Implement user-specific data filtering
- Use profile data for personalization
