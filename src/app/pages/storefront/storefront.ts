import { Component, OnInit, OnDestroy, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { SareeService, Saree } from '../../services/saree.service';
import { AuthService } from '../../services/auth.service';
import { environment } from '../../../environments/environment';

@Component({
  selector: 'app-storefront',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './storefront.html',
  styleUrl: './storefront.css'
})
export class StorefrontComponent implements OnInit, OnDestroy {
  sarees = signal<Saree[]>([]);
  selectedWeave = signal<string>('All');
  selectedOccasion = signal<string>('All');
  loading = signal<boolean>(true);

  bannerImages = [
    {
      url: 'https://res.cloudinary.com/sxmcfgij/image/upload/v1798781882/pexels-atulchoudharya9-5447529.jpg',
      title: 'Madanapalle Pattu Collection',
      subtitle: 'Handwoven pure silk for weddings & celebrations'
    },
    {
      url: 'https://res.cloudinary.com/sxmcfgij/image/upload/v1798781272/pexels-pexels-user-1493533273-27575174.jpg',
      title: 'Festive Zari Weaves',
      subtitle: 'Rich borders and traditional craftsmanship'
    },
    {
      url: 'https://res.cloudinary.com/sxmcfgij/image/upload/v1798781882/pexels-alan-george-939850-37706758.jpg',
      title: 'New Bridal Arrivals',
      subtitle: 'Direct from weavers — enquire on WhatsApp'
    }
  ];

  currentSlide = signal<number>(0);
  private slideInterval: ReturnType<typeof setInterval> | null = null;

  weaves = ['All', 'Madanapalle Pattu', 'Kanchipuram Silk', 'Banarasi Silk', 'Mysore Crepe Silk', 'Tussar Silk', 'Organza'];
  occasions = ['All', 'Wedding', 'Festive', 'Party', 'Pooja', 'Casual'];

  filteredSarees = computed(() => {
    return this.sarees().filter(s => {
      const matchWeave = this.selectedWeave() === 'All' || s.weave === this.selectedWeave();
      const matchOccasion = this.selectedOccasion() === 'All' || s.occasion === this.selectedOccasion();
      return matchWeave && matchOccasion;
    });
  });

  // Groups sarees by Design Type (Type A in row 1, Type B in row 2, etc.)
  groupedSarees = computed(() => {
    const groups = new Map<string, Saree[]>();

    for (const saree of this.filteredSarees()) {
      const type = (saree.designType || 'Type A Design').trim();
      if (!groups.has(type)) {
        groups.set(type, []);
      }
      groups.get(type)!.push(saree);
    }

    return Array.from(groups.entries())
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([designType, items]) => ({ designType, items }));
  });

  // Popup Gallery: Cover photo + Additional photos of the clicked saree
  selectedSaree = signal<Saree | null>(null);
  currentPhotoIndex = signal<number>(0);

  activeSareePhotos = computed(() => {
    const saree = this.selectedSaree();
    if (!saree) return [];
    return [saree.imageUrl, ...(saree.additionalImages || [])];
  });

  constructor(
    private sareeService: SareeService,
    public authService: AuthService
  ) {}

  async ngOnInit() {
    this.startAutoSlide();
    try {
      const list = await this.sareeService.getSarees();
      this.sarees.set(list);
    } finally {
      this.loading.set(false);
    }
  }

  ngOnDestroy() {
    if (this.slideInterval) {
      clearInterval(this.slideInterval);
    }
  }

  startAutoSlide() {
    this.slideInterval = setInterval(() => {
      this.nextSlide();
    }, 4000);
  }

  nextSlide() {
    this.currentSlide.update(i => (i + 1) % this.bannerImages.length);
  }

  prevSlide() {
    this.currentSlide.update(i => (i - 1 + this.bannerImages.length) % this.bannerImages.length);
  }

  goToSlide(index: number) {
    this.currentSlide.set(index);
  }

  openLightbox(saree: Saree) {
    this.selectedSaree.set(saree);
    this.currentPhotoIndex.set(0);
  }

  closeLightbox() {
    this.selectedSaree.set(null);
    this.currentPhotoIndex.set(0);
  }

  nextLightbox() {
    const total = this.activeSareePhotos().length;
    if (total > 1) {
      this.currentPhotoIndex.update(i => (i + 1) % total);
    }
  }

  prevLightbox() {
    const total = this.activeSareePhotos().length;
    if (total > 1) {
      this.currentPhotoIndex.update(i => (i - 1 + total) % total);
    }
  }

  selectPhoto(index: number) {
    this.currentPhotoIndex.set(index);
  }

  getDiscount(regular: number, sale: number): number {
    if (!regular || regular <= sale) return 0;
    return Math.round(((regular - sale) / regular) * 100);
  }

  enquireOnWhatsApp(saree: Saree) {
    const message =
      `Hello Madanapalle Pattu Saree! I would like to know the price and details for this saree:\n\n` +
      `*Saree:* ${saree.name}\n` + `*Design:* ${saree.designType || 'Type A Design'}\n` +
      `*Weave:* ${saree.weave}\n` + `*Color:* ${saree.color}\n` +
      `*Occasion:* ${saree.occasion}\n` + `*Photo:* ${saree.imageUrl}`;

    const url = `https://wa.me/${environment.whatsappNumber}?text=${encodeURIComponent(message)}`;
    window.open(url, '_blank');
  }
}