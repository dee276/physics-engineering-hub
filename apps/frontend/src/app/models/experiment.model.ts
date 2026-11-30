export interface Experiment {
  id: string;
  title: string;
  description: string;
  course: string;
  dimension: '2D' | '3D';
  category: 'statics' | 'dynamics';
  status: 'available' | 'planned';
}
