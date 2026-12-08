
import { useMemo, useState } from "react";

import {
    ReactFlow,
    Background,
    Controls,
    MiniMap,
    MarkerType
} from "@xyflow/react";

import "@xyflow/react/dist/style.css";

export default function AssumptionMap({
    assumptions = []
}) {
    const [selected, setSelected] = useState(null);

    const { nodes, edges } = useMemo(() => {
        const nodes = [];
        const edges = [];

        const spacing = 280;

        nodes.push({
            id: "startup",

            position: {
                x: Math.max(
                    0,
                    (assumptions.length - 1) *
                    spacing / 2
                ),
                y: 0
            },

            data: {
                label: "Startup Hypothesis"
            },

            style: {
                background: "#291b48",
                border: "1px solid #8b5cf6",
                color: "#ddd6fe",
                padding: 18,
                width: 210,
                borderRadius: 14
            }
        });

        assumptions.forEach((assumption, index) => {
            const x = index * spacing;

            const color =
                assumption.status === "challenged"
                    ? "#f59e0b"
                    : "#71717a";

            nodes.push({
                id: assumption.id,

                position: {
                    x,
                    y: 150
                },

                data: {
                    label: assumption.text,
                    assumption
                },

                style: {
                    width: 230,
                    padding: 16,
                    background: "#171824",
                    color: "#e4e4ef",
                    border: `1px solid ${color}`,
                    borderRadius: 12,
                    fontSize: 12
                }
            });

            edges.push({
                id: `startup-${assumption.id}`,

                source: "startup",
                target: assumption.id,

                animated: true,

                style: {
                    stroke: "#8b5cf6"
                },

                markerEnd: {
                    type: MarkerType.ArrowClosed,
                    color: "#8b5cf6"
                }
            });

            const related =
                assumption.relatedFindings || [];

            const evidenceId =
                `${assumption.id}-evidence`;

            nodes.push({
                id: evidenceId,

                position: {
                    x,
                    y: 330
                },

                data: {
                    label: related.length
                        ? `${related.length} related findings`
                        : "No linked findings",

                    assumption
                },

                style: {
                    width: 230,
                    padding: 14,
                    borderRadius: 10,
                    background: "#101e29",

                    border: related.length
                        ? "1px solid #38bdf8"
                        : "1px dashed #f59e0b",

                    color: "#bae6fd",
                    fontSize: 12
                }
            });

            edges.push({
                id: `${assumption.id}-link`,

                source: assumption.id,
                target: evidenceId,

                style: {
                    stroke: related.length
                        ? "#38bdf8"
                        : "#f59e0b",

                    strokeDasharray: "5 5"
                }
            });
        });

        return { nodes, edges };

    }, [assumptions]);

    return (
        <div className="ct-assumption-section">
            <div className="ct-flow">
                <ReactFlow
                    nodes={nodes}
                    edges={edges}
                    fitView
                    fitViewOptions={{
                        padding: 0.25
                    }}
                    minZoom={0.1}
                    maxZoom={2}
                    nodesDraggable={false}
                    nodesConnectable={false}
                    colorMode="dark"

                    onNodeClick={(_, node) =>
                        setSelected(
                            node.data.assumption || null
                        )
                    }
                >
                    <Background
                        gap={24}
                        color="#282838"
                        size={1}
                    />

                    <Controls />

                    <MiniMap
                        nodeColor="#8b5cf6"
                        maskColor="#090a1170"
                        pannable
                        zoomable
                    />
                </ReactFlow>
            </div>

            {selected && (
                <div className="ct-assumption-detail">
                    <span className="ct-kicker">
                        SELECTED ASSUMPTION
                    </span>

                    <h3>{selected.text}</h3>

                    <span className="ct-status">
                        {selected.status}
                    </span>

                    {selected.challenges.map(
                        (challenge, index) => (
                            <div
                                className="ct-detail-item"
                                key={index}
                            >
                                <strong>
                                    Critical challenge
                                </strong>

                                <p>
                                    {challenge.challenge}
                                </p>

                                <strong>
                                    Suggested experiment
                                </strong>

                                <p>
                                    {
                                        challenge
                                        .validationExperiment
                                    }
                                </p>
                            </div>
                        )
                    )}

                    <h4>Related findings</h4>

                    {selected.relatedFindings.length
                        ? selected.relatedFindings.map(
                            finding => (
                                <p
                                    className="ct-detail-item"
                                    key={finding.id}
                                >
                                    {finding.claim}
                                </p>
                            )
                        )
                        : <p>
                            No related findings available.
                          </p>}

                    <small>
                        Shared sources indicate a possible
                        relationship, not verified support
                        for the assumption.
                    </small>
                </div>
            )}
        </div>
    );
}

