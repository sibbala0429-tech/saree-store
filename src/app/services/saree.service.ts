import { Injectable } from '@angular/core';
import {
  collection,
  addDoc,
  getDocs,
  deleteDoc,
  updateDoc,
  doc,
  orderBy,
  query
} from 'firebase/firestore';
import { FirebaseService } from './firebase.service';
import { environment } from '../../environments/environment';

export interface Saree {
  id?: string;
  name: string;
  designType?: string;         // e.g., "Type A Design"
  note?: string;
  weave: string;
  occasion: string;
  color: string;
  regularPrice: number;
  salePrice: number;
  stock: number;
  imageUrl: string;            // Cover Image
  additionalImages?: string[]; // Remaining photos for the same saree
  createdAt: string;
}

@Injectable({
  providedIn: 'root'
})
export class SareeService {
  constructor(private firebase: FirebaseService) {}

  // Upload a single image file to Cloudinary and return the live image URL
  async uploadImage(file: File): Promise<string> {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('upload_preset', environment.cloudinary.uploadPreset);

    const url = `https://api.cloudinary.com/v1_1/${environment.cloudinary.cloudName}/image/upload`;
    const response = await fetch(url, {
      method: 'POST',
      body: formData
    });

    if (!response.ok) {
      throw new Error('Image upload to Cloudinary failed. Check your Cloud Name and Upload Preset.');
    }

    const data = await response.json();
    return data.secure_url;
  }

  // Upload multiple additional photos to Cloudinary in parallel
  async uploadMultipleImages(files: File[]): Promise<string[]> {
    if (!files.length) return [];
    return await Promise.all(files.map((file) => this.uploadImage(file)));
  }

  // Save a new saree to Firestore
  async addSaree(saree: Omit<Saree, 'id'>) {
    const sareesRef = collection(this.firebase.db, 'sarees');
    return await addDoc(sareesRef, saree);
  }

  // Update an existing saree (details + photo order) in Firestore
  async updateSaree(id: string, data: Partial<Saree>) {
    const sareeDoc = doc(this.firebase.db, 'sarees', id);
    return await updateDoc(sareeDoc, data);
  }

  // Fetch all sarees from Firestore
  async getSarees(): Promise<Saree[]> {
    const sareesRef = collection(this.firebase.db, 'sarees');
    const q = query(sareesRef, orderBy('createdAt', 'desc'));
    const snapshot = await getDocs(q);
    return snapshot.docs.map((d) => ({
      id: d.id,
      ...(d.data() as Omit<Saree, 'id'>)
    }));
  }

  // Delete a saree from Firestore
  async deleteSaree(id: string) {
    const sareeDoc = doc(this.firebase.db, 'sarees', id);
    return await deleteDoc(sareeDoc);
  }
}