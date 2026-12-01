import { Component } from '@angular/core';

@Component({
  selector: 'app-training',
  imports: [],
  templateUrl: './training.html',
  styleUrl: './training.scss',
})
export class Training {
  index = 0;
  selected = '';
  feedback = '';
  readonly questions = [
    {
      prompt: 'A 10 N force east is balanced by:',
      options: ['10 N west', '10 N north'],
      answer: '10 N west',
    },
    { prompt: 'The SI unit of moment is:', options: ['N·m', 'N/s'], answer: 'N·m' },
    {
      prompt: 'With constant acceleration, velocity:',
      options: ['changes linearly with time', 'is always zero'],
      answer: 'changes linearly with time',
    },
  ];
  get current() {
    return this.questions[this.index];
  }
  answer(value: string): void {
    this.selected = value;
    this.feedback = value === this.current.answer ? 'Correct.' : `Review: ${this.current.answer}.`;
    if (value === this.current.answer) this.saveProgress();
  }
  next(): void {
    this.index = (this.index + 1) % this.questions.length;
    this.selected = '';
    this.feedback = '';
  }
  private saveProgress(): void {
    try {
      localStorage.setItem('physics-hub:training-progress', String(this.index + 1));
    } catch {
      /* optional */
    }
  }
}
