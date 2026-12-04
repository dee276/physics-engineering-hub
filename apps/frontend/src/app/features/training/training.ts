import { Component, ChangeDetectionStrategy } from '@angular/core';

@Component({
  selector: 'app-training',
  imports: [],
  templateUrl: './training.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrl: './training.scss',
})
export class Training {
  index = 0;
  selected = '';
  feedback = '';
  score = 0;
  completed = false;
  private answered = new Set<number>();
  readonly questions = [
    {
      prompt: 'A 10 N force east is balanced by:',
      options: ['10 N west', '10 N north'],
      answer: '10 N west',
      explanation: 'Equilibrium requires an equal force in the opposite direction.',
    },
    {
      prompt: 'The SI unit of moment is:',
      options: ['N·m', 'N/s'],
      answer: 'N·m',
      explanation: 'Moment is r × F, so its SI unit is metre-newton (N·m).',
    },
    {
      prompt: 'With constant acceleration, velocity:',
      options: ['changes linearly with time', 'is always zero'],
      answer: 'changes linearly with time',
      explanation: 'The constant-acceleration relation is v = v₀ + at.',
    },
    {
      prompt: 'A 2 kg mass accelerates at 3 m/s². What is the net force?',
      options: ['6 N', '5 N'],
      answer: '6 N',
      explanation: 'Newton’s second law gives F = ma = 2 kg × 3 m/s² = 6 N.',
    },
  ];
  constructor() {
    try {
      const saved = Number(localStorage.getItem('physics-hub:training-progress'));
      if (Number.isInteger(saved) && saved > 0 && saved < this.questions.length) {
        this.index = saved;
      }
    } catch {
      /* optional */
    }
  }
  get current() {
    return this.questions[this.index];
  }
  answer(value: string): void {
    this.selected = value;
    const correct = value === this.current.answer;
    this.feedback = correct
      ? `Correct. ${this.current.explanation}`
      : `Not quite. ${this.current.explanation}`;
    if (correct && !this.answered.has(this.index)) {
      this.score += 1;
      this.answered.add(this.index);
      this.saveProgress();
    }
  }
  next(): void {
    if (this.index === this.questions.length - 1) {
      this.completed = true;
      return;
    }
    this.index += 1;
    this.selected = '';
    this.feedback = '';
  }
  restart(): void {
    this.index = 0;
    this.selected = '';
    this.feedback = '';
    this.score = 0;
    this.completed = false;
    this.answered.clear();
    this.saveProgress();
  }
  private saveProgress(): void {
    try {
      localStorage.setItem('physics-hub:training-progress', String(this.index + 1));
    } catch {
      /* optional */
    }
  }
}
