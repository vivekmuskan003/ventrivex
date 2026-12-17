import { useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
    AlertTriangle,
    ArrowLeft,
    Database,
    ExternalLink,
    LoaderCircle,
    Network,
    Search
} from "lucide-react";
import {
    Background,
    Controls,
    Handle,
    MiniMap,
    Position,
    ReactFlow
} from "@xyflow/react";
import "@xyflow/react/dist/style.css";
import { evidenceDNAService } from "../services/evidenceDNAService";
import "../styles/evidence-dna.css";

function EvidenceNode({ data }) {
    return (
        <article className={`ed-node ed-node-${data.kind}`}>
            <Handle
                isConnectable={false}
                position={Position.Left}
                type="target"
            />
            <small>{data.kind}</small>
            <strong>{data.label}</strong>
            {data.subtitle && <span>{data.subtitle}</span>}
            <Handle
                isConnectable={false}
                position={Position.Right}
                type="source"
            />
        </article>
    );
}

const nodeTypes = {
    evidence: EvidenceNode
};

const kindLabels = {
    all: "All evidence",
    project: "Project",
    assumption: "Assumptions",
    finding: "Findings",
    source: "Sources",
    risk: "Risks",
    experiment: "Experiments",
    decision: "Founder decisions",
    boardroom: "Boardroom",
    argument: "Perspectives",
    challenge: "Challenges"
};

function safeExternalUrl(value) {
    try {
        const url = new URL(value);
        return ["https:", "http:"].includes(url.protocol)
            ? url.href
            : null;
    } catch {
        return null;
    }
}

export default function EvidenceDNA() {
    const { id } = useParams();
    const [graph, setGraph] = useState(null);
    const [selected, setSelected] = useState(null);
    const [filter, setFilter] = useState("all");
    const [search, setSearch] = useState("");
    const [loadedId, setLoadedId] = useState(null);
    const [error, setError] = useState("");

    useEffect(() => {
        let active = true;

        evidenceDNAService.getGraph(id)
            .then(result => {
                if (!active) return;
                setError("");
                setGraph(result);
            })
            .catch(loadError => {
                if (!active) return;
                setError(
                    loadError.response?.data?.message ||
                    "Unable to load Evidence DNA."
                );
            })
            .finally(() => {
                if (active) setLoadedId(id);
            });

        return () => {
            active = false;
        };
    }, [id]);

    const loading = loadedId !== id;

    const visibleNodes = useMemo(() => {
        if (!graph) return [];
        const query = search.trim().toLowerCase();

        return graph.nodes.filter(node => {
            const kindMatches =
                filter === "all" || node.data.kind === filter;
            const textMatches = !query || [
                node.data.label,
                node.data.subtitle,
                node.data.kind
            ].some(value =>
                String(value || "").toLowerCase().includes(query)
            );

            return kindMatches && textMatches;
        });
    }, [filter, graph, search]);

    const visibleEdges = useMemo(() => {
        const visibleIds = new Set(
            visibleNodes.map(node => node.id)
        );

        return (graph?.edges || []).filter(edge =>
            visibleIds.has(edge.source) &&
            visibleIds.has(edge.target)
        );
    }, [graph, visibleNodes]);

    const nodeKindCounts = useMemo(() => {
        const counts = new Map();

        for (const node of graph?.nodes || []) {
            const kind = node.data.kind;
            counts.set(kind, (counts.get(kind) || 0) + 1);
        }

        return [...counts.entries()].sort(
            ([left], [right]) =>
                (kindLabels[left] || left).localeCompare(
                    kindLabels[right] || right
                )
        );
    }, [graph]);

    if (loading) {
        return (
            <div className="ed-state">
                <LoaderCircle className="ed-spinner" size={30} />
                <p>Assembling the project evidence graph...</p>
            </div>
        );
    }

    if (error || !graph) {
        return (
            <div className="ed-state">
                <AlertTriangle size={30} />
                <h2>{error || "Evidence DNA is unavailable."}</h2>
                <Link to={`/research/${id}`}>Return to research</Link>
            </div>
        );
    }

    const selectedDetails = selected?.data?.details || {};
    const selectedUrl = safeExternalUrl(selectedDetails.url);

    return (
        <main className="ed-page">
            <Link
                className="ed-back"
                to={`/critical-thinking/${id}`}
            >
                <ArrowLeft size={16} />
                Critical intelligence
            </Link>

            <header className="ed-header">
                <div>
                    <span className="ed-kicker">
                        <Network size={16} />
                        EVIDENCE TRACEABILITY
                    </span>
                    <h1>Evidence <span>DNA</span></h1>
                    <p>
                        Follow research claims to their cited sources,
                        see risks and suggested experiments, and trace
                        founder decisions without implying support from
                        shared citations.
                    </p>
                </div>
                <div className="ed-metrics">
                    <span>{graph.nodeCount} nodes</span>
                    <span>{graph.edgeCount} relationships</span>
                    <span>{graph.metrics.totalSources} sources</span>
                </div>
            </header>

            <section className="ed-toolbar" aria-label="Graph filters">
                <label className="ed-search">
                    <Search size={16} />
                    <input
                        onChange={event => setSearch(event.target.value)}
                        placeholder="Search nodes"
                        type="search"
                        value={search}
                    />
                </label>
                <label className="ed-filter">
                    <span>Filter</span>
                    <select
                        onChange={event => setFilter(event.target.value)}
                        value={filter}
                    >
                        {Object.entries(kindLabels).map(([value, label]) => (
                            <option key={value} value={value}>{label}</option>
                        ))}
                    </select>
                </label>
                <span className="ed-visible-count">
                    Showing {visibleNodes.length} of {graph.nodeCount}
                </span>
            </section>

            <section className="ed-workspace">
                <div className="ed-flow">
                    {visibleNodes.length ? (
                        <ReactFlow
                            colorMode="dark"
                            edges={visibleEdges}
                            fitView
                            fitViewOptions={{ padding: 0.18 }}
                            maxZoom={1.6}
                            minZoom={0.1}
                            nodes={visibleNodes}
                            nodesConnectable={false}
                            nodesDraggable={false}
                            nodeTypes={nodeTypes}
                            onNodeClick={(_, node) => setSelected(node)}
                        >
                            <Background
                                color="#293046"
                                gap={26}
                                size={1}
                            />
                            <Controls />
                            <MiniMap
                                maskColor="#080a1270"
                                nodeColor={node => {
                                    const colors = {
                                        project: "#8b5cf6",
                                        finding: "#5b9cff",
                                        source: "#38bdf8",
                                        risk: "#fb7185",
                                        experiment: "#34d399",
                                        decision: "#fbbf24"
                                    };
                                    return colors[node.data.kind] || "#9ca3af";
                                }}
                                pannable
                                zoomable
                            />
                        </ReactFlow>
                    ) : (
                        <div className="ed-empty">
                            <Database size={25} />
                            <p>No nodes match the current filters.</p>
                        </div>
                    )}
                </div>

                <aside className="ed-detail">
                    {selected ? (
                        <>
                            <span className={`ed-kind ed-kind-${selected.data.kind}`}>
                                {kindLabels[selected.data.kind] ||
                                    selected.data.kind}
                            </span>
                            <h2>{selected.data.label}</h2>
                            {selected.data.subtitle && (
                                <p className="ed-subtitle">
                                    {selected.data.subtitle}
                                </p>
                            )}
                            {Object.entries(selectedDetails).map(
                                ([key, value]) => {
                                    if (
                                        value == null ||
                                        value === "" ||
                                        key === "url"
                                    ) {
                                        return null;
                                    }

                                    const displayValue =
                                        Array.isArray(value)
                                            ? value.join(", ")
                                            : typeof value === "object"
                                                ? JSON.stringify(value)
                                                : String(value);

                                    return (
                                        <div className="ed-detail-row" key={key}>
                                            <strong>
                                                {key.replace(/([A-Z])/g, " $1")}
                                            </strong>
                                            <p>{displayValue}</p>
                                        </div>
                                    );
                                }
                            )}
                            {selectedUrl && (
                                <a
                                    className="ed-source-link"
                                    href={selectedUrl}
                                    rel="noreferrer"
                                    target="_blank"
                                >
                                    Open source
                                    <ExternalLink size={14} />
                                </a>
                            )}
                            <small>
                                Node ID: {selected.id}
                            </small>
                        </>
                    ) : (
                        <div className="ed-detail-empty">
                            <Network size={22} />
                            <h2>Select a node</h2>
                            <p>
                                Inspect the evidence, status and source
                                references for any graph item.
                            </p>
                        </div>
                    )}
                    <div className="ed-legend">
                        <div className="ed-legend-heading">
                            <strong>Graph legend</strong>
                            <span>{graph.nodeCount} items</span>
                        </div>
                        {nodeKindCounts.map(([kind, count]) => (
                            <div
                                className="ed-legend-item"
                                key={kind}
                            >
                                <span
                                    className={`ed-legend-dot ed-legend-${kind}`}
                                    aria-hidden="true"
                                />
                                <span>
                                    {kindLabels[kind] || kind}
                                </span>
                                <strong>{count}</strong>
                            </div>
                        ))}
                    </div>
                </aside>
            </section>

            {Object.values(graph.truncated || {}).some(Boolean) && (
                <p className="ed-truncated">
                    <AlertTriangle size={14} />
                    The graph is capped for readability. Some entities
                    are omitted from this view.
                </p>
            )}

            <p className="ed-integrity-note">
                Relationship labels indicate stored references, not proof.
                A citation or shared source does not establish that a source
                supports an assumption or claim.
            </p>
        </main>
    );
}
