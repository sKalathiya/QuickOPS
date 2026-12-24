import type { AvailableAgent } from "@/lib/types";

import styles from "@/components/dashboard/Dashboard.module.css";

type AgentCapacityProps = {
  agents: AvailableAgent[];
  loading: boolean;
};

export default function AgentCapacity({ agents, loading }: AgentCapacityProps) {
  return (
    <section aria-labelledby="agent-capacity-heading">
      <h2 id="agent-capacity-heading" className={styles.sectionTitle}>
        Agent capacity
      </h2>

      {loading && agents.length === 0 && <p role="status">Loading agents...</p>}

      {!loading && agents.length === 0 && <p>No agents available.</p>}

      <div className={styles.agentGrid}>
        {agents.map((agent) => (
          <article key={agent.id} className={styles.agentCard}>
            <div className={styles.agentHeader}>
              <h3>{agent.name}</h3>

              <span className={styles.muted}>{agent.id}</span>
            </div>

            <div className={styles.skills}>
              {agent.skills.map((skill) => (
                <span key={skill} className={styles.skillBadge}>
                  {skill.toUpperCase()}
                </span>
              ))}
            </div>

            <div className={styles.capacity}>
              <strong>{agent.remainingCapacity}</strong>
              <span> / {agent.capacity} points available</span>
            </div>

            <progress
              aria-label={`${agent.name} remaining capacity`}
              value={agent.remainingCapacity}
              max={Math.max(1, agent.capacity)}
              className={styles.progress}
            />

            <p className={styles.muted}>
              {agent.capacity - agent.remainingCapacity}
              {" points assigned"}
            </p>
          </article>
        ))}
      </div>
    </section>
  );
}
