
export interface Activity {
  id: string;
  name: string;
  capacity: number;
}

export interface Camper {
  id: string;
  name: string;
  grade: number; // 4 to 10
  choice1: string;
  choice2: string;
  choice3: string;
  choice4: string;
}

export interface Assignment {
  camperId: string;
  camperName: string;
  camperGrade: number;
  assignedActivity: string | null;
  choiceRank: number | 'None'; // 1, 2, 3, 4, or 'None'
}

export interface AssignmentStats {
  totalCampers: number;
  firstChoiceCount: number;
  secondChoiceCount: number;
  thirdChoiceCount: number;
  fourthChoiceCount: number;
  unassignedCount: number;
  activityLoads: Record<string, number>;
}
