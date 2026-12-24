import type {
  QueueFilters,
  PriorityFilter,
  AssignmentFilter,
} from "@/components/dashboard/types";

import styles from "@/components/dashboard/Dashboard.module.css";

type RequestFiltersProps = {
  filters: QueueFilters;
  loading: boolean;
  onChange: (filters: QueueFilters) => void;
  onRefresh: () => void;
};

export default function RequestFilters({
  filters,
  loading,
  onChange,
  onRefresh,
}: RequestFiltersProps) {
  return (
    <div className={styles.filters}>
      <label>
        Priority
        <select
          value={filters.priority}
          onChange={(event) =>
            onChange({
              ...filters,
              priority: event.target.value as PriorityFilter,
            })
          }
        >
          <option value="all">All priorities</option>
          <option value="1">High</option>
          <option value="2">Medium</option>
          <option value="3">Low</option>
        </select>
      </label>

      <label>
        Assignment
        <select
          value={filters.assignment}
          onChange={(event) =>
            onChange({
              ...filters,
              assignment: event.target.value as AssignmentFilter,
            })
          }
        >
          <option value="all">All requests</option>
          <option value="assigned">Assigned</option>
          <option value="unassigned">Unassigned</option>
        </select>
      </label>

      <button
        type="button"
        disabled={loading}
        onClick={onRefresh}
        className={styles.secondaryButton}
      >
        Refresh
      </button>
    </div>
  );
}
