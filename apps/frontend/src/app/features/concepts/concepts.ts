import { Component, ChangeDetectionStrategy } from '@angular/core';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-concepts',
  imports: [FormsModule],
  templateUrl: './concepts.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrl: './concepts.scss',
})
export class Concepts {
  selected = 0;
  response = '';
  attempted = false;
  readonly concepts = [
    {
      title: 'Equilibrium',
      text: 'A particle is in equilibrium when the vector sum of all forces is zero.',
      check: 'Which quantity must be zero?',
      answer: 'The resultant force vector.',
    },
    {
      title: 'Moment',
      text: 'The moment of a force about O is r × F, preserving direction through the right-hand rule.',
      check: 'What changes when the reference point moves?',
      answer: 'The position vector and therefore the moment.',
    },
    {
      title: 'Acceleration',
      text: 'For constant acceleration, v=v₀+at and Δx=v₀t+½at².',
      check: 'What assumption supports these formulas?',
      answer: 'Acceleration remains constant over the interval.',
    },
  ];
  choose(index: number): void {
    this.selected = index;
    this.response = '';
    this.attempted = false;
  }
  submit(): void {
    this.attempted = true;
  }
}
