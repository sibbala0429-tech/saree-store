import { Component, OnInit, signal, computed } from '@angular/core';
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
export class StorefrontComponent implements OnInit {
  sarees = signal<Saree[]>([]);
  selectedWeave = signal<string>('All');
  selectedOccasion = signal<string>('All');
  loading = signal<boolean>(true);

  weaves = ['All', 'Madanapalle Pattu', 'Kanchipuram Silk', 'Banarasi Silk', 'Mysore Crepe Silk', 'Tussar Silk', 'Organza'];
  occasions = ['All', 'Wedding', 'Festive', 'Party', 'Pooja', 'Casual'];

  filteredSarees = computed(() => {
    return this.sarees().filter(s => {
      const matchWeave = this.selectedWeave() === 'All' || s.weave === this.selectedWeave();
      const matchOccasion = this.selectedOccasion() === 'All' || s.occasion === this.selectedOccasion();
      return matchWeave && matchOccasion;
    });
  });

  constructor(
    private sareeService: SareeService,
    public authService: AuthService
  ) {}

  async ngOnInit() {
    try {
      const list = await this.sareeService.getSarees();
      this.sarees.set(list);
    } finally {
      this.loading.set(false);
    }
  }

  getDiscount(regular: number, sale: number): number {
    if (!regular || regular <= sale) return 0;
    return Math.round(((regular - sale) / regular) * 100);
  }
  enquireOnWhatsApp(saree: Saree) {
    const message =
      `Hello Madanapalle Pattu Saree! I would like to know the price and details for this saree:\n\n` +
      `*Saree:* ${saree.name}\n` +
      `*Weave:* ${saree.weave}\n` +
      `*Color:* ${saree.color}\n` +
      `*Occasion:* ${saree.occasion}\n` +
      `*Photo:* ${saree.imageUrl}`;

    const url = `https://wa.me/${environment.whatsappNumber}?text=${encodeURIComponent(message)}`;
    window.open(url, '_blank');
  }
}