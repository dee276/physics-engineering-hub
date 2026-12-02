import { provideZonelessChangeDetection } from '@angular/core';
import { RouterTestingHarness } from '@angular/router/testing';
import { provideRouter } from '@angular/router';
import { TestBed } from '@angular/core/testing';
import { routes } from './app.routes';
import { Training } from './features/training/training';
import { Settings } from './features/settings/settings';
import { ProblemSolver } from './features/problem-solver/problem-solver';

describe('application integration flows', () => {
  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({
      providers: [provideZonelessChangeDetection(), provideRouter(routes)],
    });
  });

  it('navigates to training and persists a correct answer', async () => {
    const harness = await RouterTestingHarness.create();
    await harness.navigateByUrl('/training', Training);

    const answer = harness.routeNativeElement?.querySelector('button') as HTMLButtonElement;
    answer.click();
    harness.detectChanges();

    expect(harness.routeNativeElement?.textContent).toContain('Correct.');
    expect(localStorage.getItem('physics-hub:training-progress')).toBe('1');
  });

  it('navigates to settings and persists preference changes', async () => {
    const harness = await RouterTestingHarness.create();
    await harness.navigateByUrl('/settings', Settings);

    const checkbox = harness.routeNativeElement?.querySelector(
      'input[type="checkbox"]',
    ) as HTMLInputElement;
    checkbox.click();
    harness.detectChanges();

    expect(JSON.parse(localStorage.getItem('physics-hub:settings') ?? '{}')).toEqual({
      showUnits: false,
      compactTables: false,
    });
  });

  it('shows a single explicit default force as unbalanced', async () => {
    const harness = await RouterTestingHarness.create();
    await harness.navigateByUrl('/problem-solver', ProblemSolver);

    expect(harness.routeNativeElement?.textContent).toContain('ΣF = (10.000, 0.000, 0.000) N');
    expect(harness.routeNativeElement?.textContent).toContain('Unbalanced');
    expect(harness.routeNativeElement?.textContent).toContain('ΣMz =');
  });

  it('keeps both laboratory routes lazy-loaded in the application route table', () => {
    const twoDimensional = routes.find((route) => route.path === 'virtual-lab/equilibrium-2d');
    const threeDimensional = routes.find((route) => route.path === 'virtual-lab/equilibrium-3d');

    expect(twoDimensional?.loadComponent).toEqual(jasmine.any(Function));
    expect(threeDimensional?.loadComponent).toEqual(jasmine.any(Function));
    expect(twoDimensional?.component).toBeUndefined();
    expect(threeDimensional?.component).toBeUndefined();
  });
});
