"use client";

import { useEffect, useState } from "react";

import Navbar from "@/components/navbar/Navbar";
import AgentCapacity from "@/components/agents/AgentCapacity";
import RequestForm from "@/components/requests/RequestForm";
import RequestTable from "@/components/requests/RequestTable";

import { fetchJson } from "@/lib/api-client";

import type { AvailableAgent, QueueRequest } from "@/lib/types";

import type { CreateRequestInput } from "@/lib/validation";

import {
  DEFAULT_FILTERS,
  type QueueFilters,
  type AssignmentSummary,
} from "./types";

import styles from "./Dashboard.module.css";

export default function QueueDashboard() {
  const [agents, setAgents] = useState<AvailableAgent[]>([]);
  const [requests, setRequests] = useState<QueueRequest[]>([]);

  const [filters, setFilters] = useState<QueueFilters>(DEFAULT_FILTERS);

  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");

  const [busy, setBusy] = useState<"create" | "assign" | null>(null);

  const [revision, setRevision] = useState(0);

  useEffect(() => {
    const controller = new AbortController();

    async function loadData() {
      try {
        const params = new URLSearchParams({
          priority: filters.priority,
          assignment: filters.assignment,
        });

        const [agentsData, requestsData] = await Promise.all([
          fetchJson<AvailableAgent[]>("/api/agents", {
            signal: controller.signal,
          }),

          fetchJson<QueueRequest[]>(`/api/requests?${params.toString()}`, {
            signal: controller.signal,
          }),
        ]);

        if (controller.signal.aborted) return;

        setAgents(agentsData);
        setRequests(requestsData);
      } catch (error) {
        if (controller.signal.aborted) return;

        setLoadError(
          error instanceof Error ? error.message : "Unable to load queue",
        );
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    void loadData();

    return () => controller.abort();
  }, [filters, revision]);

  function refreshQueue() {
    setLoading(true);
    setLoadError("");
    setRevision((previous) => previous + 1);
  }

  function handleFilterChange(nextFilters: QueueFilters) {
    setLoading(true);
    setLoadError("");
    setFilters({ ...nextFilters });
  }

  async function createRequest(input: CreateRequestInput) {
    setBusy("create");

    try {
      await fetchJson<QueueRequest>("/api/requests", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(input),
      });

      refreshQueue();
    } finally {
      setBusy(null);
    }
  }

  async function runAssignment(): Promise<AssignmentSummary> {
    setBusy("assign");

    try {
      const result = await fetchJson<AssignmentSummary>("/api/assignment", {
        method: "POST",
      });

      refreshQueue();

      return result;
    } finally {
      setBusy(null);
    }
  }

  return (
    <div className={styles.dashboard}>
      <Navbar
        disabled={busy !== null || loading || !!loadError}
        running={busy === "assign"}
        onRun={runAssignment}
      />

      <main className={styles.container}>
        <AgentCapacity agents={agents} loading={loading} />

        <RequestForm
          disabled={busy !== null}
          submitting={busy === "create"}
          onCreate={createRequest}
        />

        <RequestTable
          requests={requests}
          agents={agents}
          filters={filters}
          loading={loading}
          error={loadError}
          onFilterChange={handleFilterChange}
          onRefresh={refreshQueue}
        />
      </main>
    </div>
  );
}
