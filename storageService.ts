import { ref, uploadBytes, getDownloadURL, deleteObject } from 'firebase/storage';
import { storage, trackEvent } from '@/firebase/config';

interface UploadOptions {
  path: string;
  file: File | Blob;
  metadata?: Record<string, any>;
  onProgress?: (progress: number) => void;
}

interface UploadResult {
  success: boolean;
  url?: string;
  error?: string;
  path?: string;
}

class StorageService {
  // Upload file to Firebase Storage
  async uploadFile(options: UploadOptions): Promise<UploadResult> {
    try {
      const { path, file, metadata } = options;
      
      // Create storage reference
      const storageRef = ref(storage, path);
      
      // Upload file
      const snapshot = await uploadBytes(storageRef, file, {
        contentType: file.type,
        customMetadata: metadata,
      });
      
      // Get download URL
      const downloadUrl = await getDownloadURL(snapshot.ref);
      
      trackEvent('file_upload', {
        path,
        size: file.size,
        type: file.type,
      });
      
      return {
        success: true,
        url: downloadUrl,
        path: snapshot.ref.fullPath,
      };
    } catch (error: any) {
      console.error('Upload error:', error);
      return {
        success: false,
        error: error.message,
      };
    }
  }

  // Upload image with compression (client-side)
  async uploadImage(
    file: File,
    path: string,
    options: {
      maxWidth?: number;
      maxHeight?: number;
      quality?: number;
    } = {}
  ): Promise<UploadResult> {
    try {
      const { maxWidth = 1200, maxHeight = 1200, quality = 0.8 } = options;
      
      // Compress image before upload
      const compressedBlob = await this.compressImage(file, {
        maxWidth,
        maxHeight,
        quality,
      });
      
      return this.uploadFile({
        path,
        file: compressedBlob,
        metadata: {
          originalName: file.name,
          originalSize: file.size.toString(),
        },
      });
    } catch (error: any) {
      console.error('Image upload error:', error);
      return {
        success: false,
        error: error.message,
      };
    }
  }

  // Compress image using canvas
  private compressImage(
    file: File,
    options: {
      maxWidth: number;
      maxHeight: number;
      quality: number;
    }
  ): Promise<Blob> {
    return new Promise((resolve, reject) => {
      const { maxWidth, maxHeight, quality } = options;
      
      const reader = new FileReader();
      reader.readAsDataURL(file);
      
      reader.onload = (event) => {
        const img = new Image();
        img.src = event.target?.result as string;
        
        img.onload = () => {
          let width = img.width;
          let height = img.height;
          
          // Calculate new dimensions
          if (width > height) {
            if (width > maxWidth) {
              height *= maxWidth / width;
              width = maxWidth;
            }
          } else {
            if (height > maxHeight) {
              width *= maxHeight / height;
              height = maxHeight;
            }
          }
          
          // Create canvas
          const canvas = document.createElement('canvas');
          canvas.width = width;
          canvas.height = height;
          
          const ctx = canvas.getContext('2d');
          if (!ctx) {
            reject(new Error('Could not get canvas context'));
            return;
          }
          
          // Draw and compress
          ctx.drawImage(img, 0, 0, width, height);
          
          canvas.toBlob(
            (blob) => {
              if (blob) {
                resolve(blob);
              } else {
                reject(new Error('Could not create blob'));
              }
            },
            file.type,
            quality
          );
        };
        
        img.onerror = () => {
          reject(new Error('Could not load image'));
        };
      };
      
      reader.onerror = () => {
        reject(new Error('Could not read file'));
      };
    });
  }

  // Upload landmark photo for delivery
  async uploadLandmarkPhoto(
    file: File,
    orderId: string
  ): Promise<UploadResult> {
    const path = `orders/${orderId}/landmark_${Date.now()}.jpg`;
    return this.uploadImage(file, path, {
      maxWidth: 800,
      maxHeight: 800,
      quality: 0.7,
    });
  }

  // Upload profile picture
  async uploadProfilePicture(
    file: File,
    userId: string
  ): Promise<UploadResult> {
    const path = `users/${userId}/profile_${Date.now()}.jpg`;
    return this.uploadImage(file, path, {
      maxWidth: 400,
      maxHeight: 400,
      quality: 0.8,
    });
  }

  // Upload chat image
  async uploadChatImage(
    file: File,
    chatId: string
  ): Promise<UploadResult> {
    const path = `chats/${chatId}/image_${Date.now()}.jpg`;
    return this.uploadImage(file, path, {
      maxWidth: 1024,
      maxHeight: 1024,
      quality: 0.75,
    });
  }

  // Delete file
  async deleteFile(path: string): Promise<boolean> {
    try {
      const fileRef = ref(storage, path);
      await deleteObject(fileRef);
      return true;
    } catch (error: any) {
      console.error('Delete error:', error);
      return false;
    }
  }

  // Get file URL
  async getFileUrl(path: string): Promise<string | null> {
    try {
      const fileRef = ref(storage, path);
      return await getDownloadURL(fileRef);
    } catch (error) {
      console.error('Get URL error:', error);
      return null;
    }
  }
}

export const storageService = new StorageService();
export default storageService;
