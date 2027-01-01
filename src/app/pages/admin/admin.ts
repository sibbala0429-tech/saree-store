import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { SareeService, Saree } from '../../services/saree.service';

@Component({
  selector: 'app-admin',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './admin.html',
  styleUrl: './admin.css'
})
export class AdminComponent implements OnInit {
  sarees = signal<Saree[]>([]);
  coverFile: File | null = null;
  additionalFiles: File[] = [];
  uploading = false;
  message = '';

  // Edit mode state
  editingSareeId: string | null = null;
  existingImages: string[] = [];

  // Form fields
  name = '';
  designType = 'Type A Design';
  note = 'Same design available in multiple colors';
  weave = 'Madanapalle Pattu';
  occasion = 'Wedding';
  color = 'Red';
  regularPrice = 0;
  salePrice = 0;
  stock = 1;

  constructor(
    public authService: AuthService,
    private sareeService: SareeService,
    private router: Router
  ) {}

  async ngOnInit() {
    await this.loadSarees();
  }

  async loadSarees() {
    const list = await this.sareeService.getSarees();
    this.sarees.set(list);
  }

  onCoverFileSelected(event: any) {
    this.coverFile = event.target.files?.[0] || null;
  }

  onAdditionalFilesSelected(event: any) {
    this.additionalFiles = event.target.files ? Array.from(event.target.files) : [];
  }

  // Load an existing saree into the form for editing
  onEdit(saree: Saree) {
    this.editingSareeId = saree.id || null;
    this.name = saree.name;
    this.designType = saree.designType || 'Type A Design';
    this.note = saree.note || 'Same design available in multiple colors';
    this.weave = saree.weave;
    this.occasion = saree.occasion;
    this.color = saree.color;
    this.regularPrice = saree.regularPrice;
    this.salePrice = saree.salePrice;
    this.stock = saree.stock;
    this.existingImages = [saree.imageUrl, ...(saree.additionalImages || [])].filter(Boolean);
    this.coverFile = null;
    this.additionalFiles = [];
    this.message = `Editing "${saree.name || 'Saree'}"`;
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  cancelEdit() {
    this.editingSareeId = null;
    this.existingImages = [];
    this.name = '';
    this.designType = 'Type A Design';
    this.note = 'Same design available in multiple colors';
    this.weave = 'Madanapalle Pattu';
    this.occasion = 'Wedding';
    this.color = 'Red';
    this.regularPrice = 0;
    this.salePrice = 0;
    this.stock = 1;
    this.coverFile = null;
    this.additionalFiles = [];
    this.message = '';
  }

  // Move photo left (-1) or right (+1)
  moveImage(index: number, direction: -1 | 1) {
    const target = index + direction;
    if (target < 0 || target >= this.existingImages.length) return;
    const updated = [...this.existingImages];
    [updated[index], updated[target]] = [updated[target], updated[index]];
    this.existingImages = updated;
  }

  // Make any photo #1 (visible first as Cover Photo)
  setAsCover(index: number) {
    if (index <= 0 || index >= this.existingImages.length) return;
    const updated = [...this.existingImages];
    const [selected] = updated.splice(index, 1);
    updated.unshift(selected);
    this.existingImages = updated;
  }

  removeExistingImage(index: number) {
    this.existingImages = this.existingImages.filter((_, i) => i !== index);
  }

  async onAddSaree() {
    if (!this.authService.isAdmin()) {
      this.message = 'Only the Admin account can manage sarees.';
      return;
    }

    if (!this.editingSareeId && !this.coverFile) {
      this.message = 'Please choose a cover photo first.';
      return;
    }

    this.uploading = true;
    this.message = this.editingSareeId ? 'Saving changes...' : 'Uploading photos to Cloudinary...';

    try {
      let finalImages = [...this.existingImages];

      // If a new cover photo was picked, upload it and place it first
      if (this.coverFile) {
        const newCoverUrl = await this.sareeService.uploadImage(this.coverFile);
        finalImages = [newCoverUrl, ...finalImages];
      }

      // If new additional photos were picked, upload and append them
      if (this.additionalFiles.length > 0) {
        const newExtraUrls = await this.sareeService.uploadMultipleImages(this.additionalFiles);
        finalImages = [...finalImages, ...newExtraUrls];
      }

      if (finalImages.length === 0) {
        this.message = 'At least one photo is required.';
        this.uploading = false;
        return;
      }

      const [imageUrl, ...additionalImages] = finalImages;

      const payload: Partial<Saree> = {
        name: this.name,
        designType: this.designType,
        note: this.note,
        weave: this.weave,
        occasion: this.occasion,
        color: this.color,
        regularPrice: Number(this.regularPrice),
        salePrice: Number(this.salePrice),
        stock: Number(this.stock),
        imageUrl,
        additionalImages
      };

      if (this.editingSareeId) {
        await this.sareeService.updateSaree(this.editingSareeId, payload);
        this.cancelEdit();
        this.message = 'Saree updated successfully!';
      } else {
        await this.sareeService.addSaree({
          ...(payload as Omit<Saree, 'id'>),
          createdAt: new Date().toISOString()
        });
        this.cancelEdit();
        this.message = 'Saree added successfully!';
      }

      await this.loadSarees();
    } catch (err: any) {
      this.message = err.message || 'Failed to save saree.';
    } finally {
      this.uploading = false;
    }
  }

  async onDelete(id?: string) {
    if (!id) return;
    if (this.editingSareeId === id) {
      this.cancelEdit();
    }
    await this.sareeService.deleteSaree(id);
    await this.loadSarees();
  }
}