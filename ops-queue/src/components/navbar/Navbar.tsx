import AssignmentAction from "@/components/assignment/AssignmentAction";

import type { AssignmentSummary } from "@/components/dashboard/types";

import styles from "@/components/dashboard/Dashboard.module.css";

type NavbarProps = {
  disabled: boolean;
  running: boolean;
  onRun: () => Promise<AssignmentSummary>;
};

export default function Navbar({ disabled, running, onRun }: NavbarProps) {
  return (
    <header className={styles.navbar}>
      <div className={styles.navbarInner}>
        <div>
          <h1 className={styles.brand}>QuickOps</h1>
          <p className={styles.subtitle}>Operational request queue</p>
        </div>

        <AssignmentAction disabled={disabled} running={running} onRun={onRun} />
      </div>
    </header>
  );
}
