import { Component, ChangeDetectionStrategy } from '@angular/core';
import { KeyValuePipe } from '@angular/common';
import {
  exportLocalReportCatalogCsv,
  readLocalReportCatalog,
  LocalReportCatalogEntry,
} from '../../simulation/reports/local-report-catalog';

@Component({
  selector: 'app-reports',
  imports: [KeyValuePipe],
  templateUrl: './reports.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrl: './reports.scss',
})
export class Reports {
  reports: LocalReportCatalogEntry[] = [];
  constructor() {
    this.refresh();
  }
  refresh(): void {
    try {
      this.reports = readLocalReportCatalog(
        typeof localStorage === 'undefined' ? null : localStorage,
      );
    } catch {
      this.reports = [];
    }
  }
  exportJson(): void {
    const blob = new Blob([JSON.stringify(this.reports, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'physics-hub-local-reports.json';
    link.click();
    URL.revokeObjectURL(url);
  }
  exportCsv(): void {
    const blob = new Blob([exportLocalReportCatalogCsv(this.reports)], {
      type: 'text/csv;charset=utf-8',
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'physics-hub-local-observations.csv';
    link.click();
    URL.revokeObjectURL(url);
  }
  print(): void {
    window.print();
  }
}
