import { useState } from "react";
import type { FormEvent } from "react";

import type { CreateRequestInput } from "@/lib/validation";
import type { Skill, Priority } from "@/lib/types";

import styles from "@/components/dashboard/Dashboard.module.css";

type RequestFormProps = {
  disabled: boolean;
  submitting: boolean;
  onCreate: (input: CreateRequestInput) => Promise<void>;
};

const initialForm = {
  title: "",
  priority: "2",
  skill: "api",
  effortPoints: "1",
};

export default function RequestForm({
  disabled,
  submitting,
  onCreate,
}: RequestFormProps) {
  const [form, setForm] = useState(initialForm);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setError("");
    setSuccess("");

    const title = form.title.trim();

    if (title.length < 3 || title.length > 120) {
      setError("Title must contain 3–120 characters.");
      return;
    }

    try {
      await onCreate({
        title,
        priority: Number(form.priority) as Priority,
        skill: form.skill as Skill,
        effortPoints: Number(form.effortPoints),
      });

      setForm(initialForm);
      setSuccess("Request created successfully.");
    } catch (error) {
      setError(
        error instanceof Error ? error.message : "Unable to create request",
      );
    }
  }

  return (
    <section className={styles.panel}>
      <h2 className={styles.sectionTitle}>Create request</h2>

      <form onSubmit={handleSubmit}>
        <fieldset disabled={disabled} className={styles.requestForm}>
          <label className={styles.titleField}>
            Request title
            <input
              type="text"
              required
              minLength={3}
              maxLength={120}
              placeholder="Describe the request"
              value={form.title}
              onChange={(event) =>
                setForm({
                  ...form,
                  title: event.target.value,
                })
              }
            />
          </label>

          <label>
            Priority
            <select
              value={form.priority}
              onChange={(event) =>
                setForm({
                  ...form,
                  priority: event.target.value,
                })
              }
            >
              <option value="1">High</option>
              <option value="2">Medium</option>
              <option value="3">Low</option>
            </select>
          </label>

          <label>
            Skill
            <select
              value={form.skill}
              onChange={(event) =>
                setForm({
                  ...form,
                  skill: event.target.value,
                })
              }
            >
              <option value="api">API</option>
              <option value="ui">UI</option>
              <option value="data">Data</option>
              <option value="security">Security</option>
            </select>
          </label>

          <label>
            Effort points
            <input
              type="number"
              required
              min={1}
              max={5}
              step={1}
              value={form.effortPoints}
              onChange={(event) =>
                setForm({
                  ...form,
                  effortPoints: event.target.value,
                })
              }
            />
          </label>

          <button type="submit" className={styles.primaryButton}>
            {submitting ? "Creating..." : "+ Add request"}
          </button>
        </fieldset>
      </form>

      {error && (
        <p role="alert" className={styles.error}>
          {error}
        </p>
      )}

      {success && (
        <p role="status" className={styles.success}>
          {success} Active filters may hide the new request.
        </p>
      )}
    </section>
  );
}
