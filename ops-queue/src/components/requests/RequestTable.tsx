import type { AvailableAgent, QueueRequest } from "@/lib/types";

import {
  DEFAULT_FILTERS,
  priorityLabels,
  getReasonLabel,
  type QueueFilters,
} from "@/components/dashboard/types";

import RequestFilters from "./RequestFilters";

import EmptyState from "../shared/emptystate";

import styles from "@/components/dashboard/Dashboard.module.css";

type RequestTableProps = {
  requests: QueueRequest[];
  agents: AvailableAgent[];
  filters: QueueFilters;
  loading: boolean;
  error: string;
  onFilterChange: (filters: QueueFilters) => void;
  onRefresh: () => void;
};

export default function RequestTable({
  requests,
  agents,
  filters,
  loading,
  error,
  onFilterChange,
  onRefresh,
}: RequestTableProps) {
  const agentNames = new Map(agents.map((agent) => [agent.id, agent.name]));

  const hasActiveFilters =
    filters.priority !== "all" || filters.assignment !== "all";

  return (
    <section className={styles.panel} aria-labelledby="request-queue-heading">
      <div className={styles.sectionHeader}>
        <h2 id="request-queue-heading">Request queue</h2>

        {!loading && !error && (
          <span className={styles.muted}>{requests.length} requests</span>
        )}
      </div>

      <RequestFilters
        filters={filters}
        loading={loading}
        onChange={onFilterChange}
        onRefresh={onRefresh}
      />

      {loading ? (
        <div className={styles.loading} role="status">
          Loading requests...
        </div>
      ) : error ? (
        <div>
          <p role="alert" className={styles.error}>
            {error}
          </p>

          <button onClick={onRefresh} className={styles.secondaryButton}>
            Try again
          </button>
        </div>
      ) : requests.length === 0 ? (
        <EmptyState
          title={
            hasActiveFilters ? "No matching requests" : "Your queue is empty"
          }
          description={
            hasActiveFilters
              ? "Try changing or clearing your current filters."
              : "Create a request to get started."
          }
          actionLabel={hasActiveFilters ? "Clear filters" : undefined}
          onAction={
            hasActiveFilters ? () => onFilterChange(DEFAULT_FILTERS) : undefined
          }
        />
      ) : (
        <div className={styles.tableWrapper}>
          <table className={styles.table} aria-label="Operational requests">
            <thead>
              <tr>
                <th scope="col">Request</th>
                <th scope="col">Priority</th>
                <th scope="col">Skill</th>
                <th scope="col">Effort</th>
                <th scope="col">Assignment</th>
              </tr>
            </thead>

            <tbody>
              {requests.map((request) => (
                <tr key={request.id}>
                  <td className={styles.requestTitle}>
                    <strong>{request.title}</strong>

                    <small>{request.id}</small>
                  </td>

                  <td>
                    <span className={styles[`priority${request.priority}`]}>
                      {priorityLabels[request.priority]}
                    </span>
                  </td>

                  <td>
                    <span className={styles.skillBadge}>
                      {request.skill.toUpperCase()}
                    </span>
                  </td>

                  <td>{request.effortPoints} pts</td>

                  <td>
                    {request.assignedAgentId ? (
                      <span className={styles.assigned}>
                        {agentNames.get(request.assignedAgentId) ??
                          request.assignedAgentId}
                      </span>
                    ) : (
                      <span
                        className={
                          request.unassignedReason
                            ? styles.unassigned
                            : styles.pending
                        }
                      >
                        {getReasonLabel(request.unassignedReason)}
                      </span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
