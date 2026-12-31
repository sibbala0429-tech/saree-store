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
  selectedFile: File | null = null;
  uploading = false;
  message = '';

  // Form fields
  name = '';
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

  onFileSelected(event: any) {
    this.selectedFile = event.target.files[0] || null;
  }

  async onAddSaree() {
    if (!this.authService.isAdmin()) {
      this.message = 'Only the Admin account can add sarees.';
      return;
    }
    if (!this.selectedFile) {
      this.message = 'Please choose a saree photo first.';
      return;
    }

    this.uploading = true;
    this.message = 'Uploading photo to Cloudinary...';

    try {
      const imageUrl = await this.sareeService.uploadImage(this.selectedFile);

      await this.sareeService.addSaree({
        name: this.name,
        weave: this.weave,
        occasion: this.occasion,
        color: this.color,
        regularPrice: Number(this.regularPrice),
        salePrice: Number(this.salePrice),
        stock: Number(this.stock),
        imageUrl,
        createdAt: new Date().toISOString()
      });

      this.message = 'Saree added successfully!';
      this.name = '';
      this.regularPrice = 0;
      this.salePrice = 0;
      this.stock = 1;
      this.selectedFile = null;
      await this.loadSarees();
    } catch (err: any) {
      this.message = err.message || 'Failed to save saree.';
    } finally {
      this.uploading = false;
    }
  }

  async onDelete(id?: string) {
    if (!id) return;
    await this.sareeService.deleteSaree(id);
    await this.loadSarees();
  }
}