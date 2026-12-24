CREATE TABLE IF NOT EXISTS agents (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    capacity INTEGER NOT NULL CHECK (capacity >= 0)
) STRICT;

CREATE TABLE IF NOT EXISTS agent_skills (
    agentId TEXT NOT NULL,
    skill TEXT NOT NULL CHECK (
        skill IN ('api', 'ui', 'data', 'security')
    ),

    PRIMARY KEY (agentId, skill),
    FOREIGN KEY (agentId) REFERENCES agents(id)
) STRICT;

CREATE TABLE IF NOT EXISTS requests (
    id TEXT PRIMARY KEY,
    title TEXT NOT NULL CHECK (length(title) BETWEEN 3 AND 120),
    priority INTEGER NOT NULL CHECK (priority IN (1, 2, 3)),
    skill TEXT NOT NULL CHECK (
        skill IN ('api', 'ui', 'data', 'security')
    ),
    effortPoints INTEGER NOT NULL CHECK (
        effortPoints BETWEEN 1 AND 5
    ),
    createdAt TEXT NOT NULL,
    assignedAgentId TEXT,
    unassignedReason TEXT CHECK (
        unassignedReason IN ('no_matching_skill', 'no_capacity')
    ),

    FOREIGN KEY (assignedAgentId) REFERENCES agents(id),

    CHECK (
        assignedAgentId IS NULL OR unassignedReason IS NULL
    )
) STRICT;

CREATE INDEX IF NOT EXISTS idx_requests_assignment
ON requests (assignedAgentId, priority, createdAt, id);