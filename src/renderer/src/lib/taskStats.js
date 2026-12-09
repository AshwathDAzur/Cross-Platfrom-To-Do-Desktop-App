import { STATUS } from '../../../shared/constants.js'

// Counts tasks per status for the three helmet badges.
export function countByStatus(tasks) {
  const counts = {
    [STATUS.NOT_STARTED]: 0,
    [STATUS.IN_PROGRESS]: 0,
    [STATUS.COMPLETED]: 0
  }
  for (const task of tasks) {
    if (task.status in counts) counts[task.status] += 1
  }
  return counts
}
