import { supabase } from './supabaseClient';

export interface UploadResult {
  url: string | null;
  error: string | null;
}

export async function uploadProfileImage(
  file: File, 
  userId: string
): Promise<UploadResult> {
  try {
    // Create a unique filename
    const fileExt = file.name.split('.').pop();
    const fileName = `${userId}-${Date.now()}.${fileExt}`;
    const filePath = `profile-images/${fileName}`;

    // Upload file to Supabase Storage (bucket should already exist)
    const { data, error } = await supabase.storage
      .from('profile-images')
      .upload(filePath, file, {
        cacheControl: '3600',
        upsert: false
      });

    if (error) {
      console.error('Upload error:', error);
      
      // If bucket doesn't exist, provide helpful error message
      if (error.message.includes('Bucket not found')) {
        return { 
          url: null, 
          error: 'Storage bucket not found. Please create a bucket named "profile-images" in your Supabase Dashboard under Storage.' 
        };
      }
      
      // If RLS policy error, provide helpful message
      if (error.message.includes('row-level security policy')) {
        return { 
          url: null, 
          error: 'Permission denied. Please check your storage policies in Supabase Dashboard.' 
        };
      }
      
      return { url: null, error: error.message };
    }

    // Get public URL
    const { data: urlData } = supabase.storage
      .from('profile-images')
      .getPublicUrl(filePath);

    return { url: urlData.publicUrl, error: null };
  } catch (error) {
    console.error('Upload error:', error);
    return { 
      url: null, 
      error: error instanceof Error ? error.message : 'Upload failed' 
    };
  }
}

export async function deleteProfileImage(imageUrl: string): Promise<boolean> {
  try {
    // Extract file path from URL
    const url = new URL(imageUrl);
    const pathParts = url.pathname.split('/');
    const fileName = pathParts[pathParts.length - 1];
    const filePath = `profile-images/${fileName}`;

    const { error } = await supabase.storage
      .from('profile-images')
      .remove([filePath]);

    if (error) {
      console.error('Delete error:', error);
      return false;
    }

    return true;
  } catch (error) {
    console.error('Delete error:', error);
    return false;
  }
}
