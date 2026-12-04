import { Component, ChangeDetectionStrategy } from '@angular/core';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-settings',
  imports: [FormsModule],
  templateUrl: './settings.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrl: './settings.scss',
})
export class Settings {
  showUnits = true;
  compactTables = false;
  constructor() {
    try {
      const value = JSON.parse(localStorage.getItem('physics-hub:settings') ?? '{}');
      this.showUnits = value.showUnits ?? true;
      this.compactTables = value.compactTables ?? false;
    } catch {
      /* optional */
    }
  }
  save(): void {
    try {
      localStorage.setItem(
        'physics-hub:settings',
        JSON.stringify({ showUnits: this.showUnits, compactTables: this.compactTables }),
      );
    } catch {
      /* optional */
    }
  }
}
