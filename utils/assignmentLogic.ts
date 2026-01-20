
import { Camper, Activity, Assignment, AssignmentStats } from "../types";

export const performAssignment = (
  campers: Camper[],
  activities: Activity[]
): { assignments: Assignment[]; stats: AssignmentStats } => {
  // Initialize capacities and results
  const remainingCapacities: Record<string, number> = {};
  activities.forEach((act) => {
    remainingCapacities[act.name.toLowerCase()] = act.capacity;
  });

  const assignments: Assignment[] = [];
  const activityLoads: Record<string, number> = {};
  activities.forEach(a => activityLoads[a.name] = 0);

  // Stats counters
  let firstChoiceCount = 0;
  let secondChoiceCount = 0;
  let thirdChoiceCount = 0;
  let fourthChoiceCount = 0;
  let unassignedCount = 0;

  // PRIORITY LOGIC:
  // Sort by Grade (Descending: 10 down to 4) to give older campers preference.
  const prioritySortedCampers = [...campers].sort((a, b) => {
    if (b.grade !== a.grade) {
      return b.grade - a.grade;
    }
    return Math.random() - 0.5; // Tie-breaker
  });

  // Utility to find activity name by string (case-insensitive)
  const findActivityName = (choice: string) => {
    return activities.find(a => a.name.toLowerCase() === choice.toLowerCase())?.name || choice;
  };

  // PASS 1: First Choice
  const remainingAfterP1: Camper[] = [];
  prioritySortedCampers.forEach(camper => {
    const c = camper.choice1.toLowerCase();
    if (remainingCapacities[c] > 0) {
      remainingCapacities[c]--;
      const activityName = findActivityName(c);
      assignments.push({ camperId: camper.id, camperName: camper.name, camperGrade: camper.grade, assignedActivity: activityName, choiceRank: 1 });
      activityLoads[activityName] = (activityLoads[activityName] || 0) + 1;
      firstChoiceCount++;
    } else {
      remainingAfterP1.push(camper);
    }
  });

  // PASS 2: Second Choice
  const remainingAfterP2: Camper[] = [];
  remainingAfterP1.forEach(camper => {
    const c = camper.choice2.toLowerCase();
    if (remainingCapacities[c] > 0) {
      remainingCapacities[c]--;
      const activityName = findActivityName(c);
      assignments.push({ camperId: camper.id, camperName: camper.name, camperGrade: camper.grade, assignedActivity: activityName, choiceRank: 2 });
      activityLoads[activityName] = (activityLoads[activityName] || 0) + 1;
      secondChoiceCount++;
    } else {
      remainingAfterP2.push(camper);
    }
  });

  // PASS 3: Third Choice
  const remainingAfterP3: Camper[] = [];
  remainingAfterP2.forEach(camper => {
    const c = camper.choice3.toLowerCase();
    if (remainingCapacities[c] > 0) {
      remainingCapacities[c]--;
      const activityName = findActivityName(c);
      assignments.push({ camperId: camper.id, camperName: camper.name, camperGrade: camper.grade, assignedActivity: activityName, choiceRank: 3 });
      activityLoads[activityName] = (activityLoads[activityName] || 0) + 1;
      thirdChoiceCount++;
    } else {
      remainingAfterP3.push(camper);
    }
  });

  // PASS 4: Fourth Choice (Mandatory Catch-all)
  const fullyUnassigned: Camper[] = [];
  remainingAfterP3.forEach(camper => {
    const c = camper.choice4.toLowerCase();
    if (remainingCapacities[c] > 0) {
      remainingCapacities[c]--;
      const activityName = findActivityName(c);
      assignments.push({ camperId: camper.id, camperName: camper.name, camperGrade: camper.grade, assignedActivity: activityName, choiceRank: 4 });
      activityLoads[activityName] = (activityLoads[activityName] || 0) + 1;
      fourthChoiceCount++;
    } else {
      fullyUnassigned.push(camper);
    }
  });

  // Final Unassigned (should be 0 if total capacity >= total campers and campers provided valid choices)
  fullyUnassigned.forEach(camper => {
    assignments.push({
      camperId: camper.id,
      camperName: camper.name,
      camperGrade: camper.grade,
      assignedActivity: null,
      choiceRank: 'None'
    });
    unassignedCount++;
  });

  const stats: AssignmentStats = {
    totalCampers: campers.length,
    firstChoiceCount,
    secondChoiceCount,
    thirdChoiceCount,
    fourthChoiceCount,
    unassignedCount,
    activityLoads
  };

  return { assignments, stats };
};
