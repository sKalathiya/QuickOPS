import { useRef, useState } from "react";

import {
  getReasonLabel,
  type AssignmentSummary,
} from "@/components/dashboard/types";

import styles from "@/components/dashboard/Dashboard.module.css";

type AssignmentActionProps = {
  disabled: boolean;
  running: boolean;
  onRun: () => Promise<AssignmentSummary>;
};

export default function AssignmentAction({
  disabled,
  running,
  onRun,
}: AssignmentActionProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);

  const [summary, setSummary] = useState<AssignmentSummary | null>(null);

  const [error, setError] = useState("");

  async function handleAssignment() {
    setError("");
    setSummary(null);

    try {
      const result = await onRun();

      setSummary(result);

      dialogRef.current?.showModal();
    } catch (error) {
      setError(error instanceof Error ? error.message : "Assignment failed");
    }
  }

  return (
    <div className={styles.assignmentAction}>
      <button
        type="button"
        className={styles.primaryButton}
        disabled={disabled}
        onClick={handleAssignment}
      >
        {running ? "Running assignment..." : "Run assignment"}
      </button>

      {error && (
        <p role="alert" className={styles.error}>
          {error}
        </p>
      )}

      <dialog
        ref={dialogRef}
        className={styles.dialog}
        aria-labelledby="assignment-result-title"
      >
        <h2 id="assignment-result-title">Assignment completed</h2>

        {summary && (
          <>
            <div className={styles.summaryGrid}>
              <div className={styles.summarySuccess}>
                <span>Newly assigned</span>
                <strong>{summary.assignedCount}</strong>
              </div>

              <div className={styles.summaryWarning}>
                <span>Unassigned</span>
                <strong>{summary.unassignedIds.length}</strong>
              </div>
            </div>

            {summary.unassigned.length > 0 ? (
              <>
                <h3>Remaining requests</h3>

                <ul className={styles.resultList}>
                  {summary.unassigned.map((item) => (
                    <li key={item.requestId}>
                      <strong>{item.requestId}</strong>

                      <span>{getReasonLabel(item.reason)}</span>
                    </li>
                  ))}
                </ul>
              </>
            ) : (
              <p>All requests are assigned.</p>
            )}
          </>
        )}

        <form method="dialog" className={styles.dialogFooter}>
          <button className={styles.primaryButton}>Done</button>
        </form>
      </dialog>
    </div>
  );
}
