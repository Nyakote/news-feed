
import { Component, inject, signal } from '@angular/core';

import {
  IonHeader,
  IonToolbar,
  IonTitle,
  IonContent,
  IonFooter,
} from '@ionic/angular';

import {
  AppTheme,
  ThemeService,
} from '../../services/theme';

import { BottomNavComponent } from '../../components/bottom-nav/bottom-nav.component';

@Component({
  selector: 'app-settings',
  templateUrl: './settings.page.html',
  styleUrls: ['./settings.page.scss'],
  standalone: true,
  imports: [
    IonHeader,
    IonToolbar,
    IonTitle,
    IonContent,
    IonFooter,
    BottomNavComponent,
  ],
})
export class SettingsPage {
  readonly themeService = inject(ThemeService);
  readonly error = signal('');

  ionViewWillEnter(): void {
    void this.themeService.init().catch(() => {
      this.error.set('Не вдалося завантажити налаштування.');
    });
  }

  async changeTheme(theme: AppTheme): Promise<void> {
    this.error.set('');

    try {
      await this.themeService.setTheme(theme);
    } catch {
      this.error.set('Не вдалося зберегти налаштування.');
    }
  }
}
