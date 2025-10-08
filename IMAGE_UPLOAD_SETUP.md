# Image Upload Setup Guide

## 🚀 Quick Setup

### 1. **Create Storage Bucket in Supabase**

1. Go to your Supabase Dashboard
2. Navigate to **Storage** → **Buckets**
3. Click **"New Bucket"**
4. Set:
   - **Name**: `profile-images`
   - **Public**: ✅ **Yes** (checked)
   - **File size limit**: `5MB` (or your preference)
   - **Allowed MIME types**: `image/*`

### 2. **Set Up Storage Policies**

Run this SQL in your Supabase SQL Editor:

```sql
-- Create policy to allow authenticated users to upload their own images
CREATE POLICY "Users can upload their own profile images" ON storage.objects
FOR INSERT WITH CHECK (
  bucket_id = 'profile-images' 
  AND auth.uid()::text = (storage.foldername(name))[1]
);

-- Create policy to allow anyone to view profile images
CREATE POLICY "Anyone can view profile images" ON storage.objects
FOR SELECT USING (bucket_id = 'profile-images');

-- Create policy to allow users to update their own profile images
CREATE POLICY "Users can update their own profile images" ON storage.objects
FOR UPDATE USING (
  bucket_id = 'profile-images' 
  AND auth.uid()::text = (storage.foldername(name))[1]
);

-- Create policy to allow users to delete their own profile images
CREATE POLICY "Users can delete their own profile images" ON storage.objects
FOR DELETE USING (
  bucket_id = 'profile-images' 
  AND auth.uid()::text = (storage.foldername(name))[1]
);
```

### 3. **Alternative: Use the Complete Setup Script**

Run the complete setup script in your Supabase SQL Editor:
- Copy and paste the contents of `database/setup_storage.sql`

## 🎯 Features

### ✅ **What You Get:**

- **Drag & Drop Upload**: Users can drag images directly onto the upload area
- **Click to Upload**: Traditional file picker when clicking the upload area
- **Image Preview**: Real-time preview of selected images
- **File Validation**: 
  - Only image files allowed
  - Maximum 5MB file size
  - JPG, PNG, GIF support
- **Change/Remove**: Easy image replacement or removal
- **Loading States**: Visual feedback during upload
- **Error Handling**: Clear error messages for failed uploads

### 🎨 **User Experience:**

1. **Profile Page**: Go to `/profile` in your app
2. **Edit Profile**: Click "Edit Profile" button
3. **Upload Image**: 
   - Click the upload area to select a file
   - Or drag and drop an image onto the area
4. **Preview**: See your image preview immediately
5. **Save**: Click "Save" to upload and update your profile

### 🔧 **Technical Details:**

- **Storage**: Images stored in Supabase Storage bucket `profile-images`
- **File Naming**: `{userId}-{timestamp}.{extension}`
- **URLs**: Public URLs generated automatically
- **Cleanup**: Old images are replaced when uploading new ones
- **Security**: Users can only upload/delete their own images

## 🚨 **Troubleshooting**

### **Upload Fails:**
- Check if storage bucket exists and is public
- Verify storage policies are set correctly
- Check file size (must be < 5MB)
- Ensure file is an image format

### **Images Not Displaying:**
- Check if bucket is set to public
- Verify the "Anyone can view" policy is active
- Check browser console for CORS errors

### **Permission Denied:**
- Ensure user is authenticated
- Check if user-specific policies are set correctly
- Verify the user ID matches the file path

## 💡 **Customization**

### **Change File Size Limit:**
```typescript
// In ImageUpload.tsx, change this line:
if (file.size > 5 * 1024 * 1024) { // 5MB
```

### **Change Allowed File Types:**
```typescript
// In ImageUpload.tsx, change this line:
if (!file.type.startsWith('image/')) {
```

### **Change Upload Area Size:**
```typescript
// In ImageUpload.tsx, change these classes:
className="w-32 h-32 rounded-full..." // Change w-32 h-32 to your preferred size
```

## 🎉 **You're All Set!**

Once you've completed the setup, users can:
- Upload profile pictures by clicking or dragging
- See real-time previews
- Change or remove their images
- Have their images automatically stored and served from Supabase

The feature is fully integrated into your existing profile system! 🚀
