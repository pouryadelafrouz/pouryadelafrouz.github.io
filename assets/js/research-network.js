const nodes = networkData.nodes;
const edges = networkData.edges;

const colors = {
  Project: "#0072B2",
  Publication: "#E69F00",
  "Co-author": "#009E73",
};

const types = Object.keys(colors);
const active = new Set(types);

// Calculate network layout
const simulation = d3
  .forceSimulation(nodes)
  .force(
    "link",
    d3
      .forceLink(edges)
      .id((d) => d.id)
      .distance(100)
  )
  .force("charge", d3.forceManyBody().strength(-250))
  .force("center", d3.forceCenter(0, 0))
  .force("collision", d3.forceCollide(25))
  .stop();

simulation.tick(300);

// Draw network
function drawNetwork() {
  const visibleNodes = nodes.filter((n) => active.has(n.type));

  const visibleEdges = edges.filter((e) => active.has(e.source.type) && active.has(e.target.type));

  const edgeTrace = {
    x: visibleEdges.flatMap((e) => [e.source.x, e.target.x, null]),
    y: visibleEdges.flatMap((e) => [e.source.y, e.target.y, null]),
    type: "scatter",
    mode: "lines",
    line: { color: "#999999", width: 1 },
    hoverinfo: "skip",
    showlegend: false,
  };

  const nodeTraces = types
    .filter((type) => active.has(type))
    .map((type) => {
      const group = visibleNodes.filter((n) => n.type === type);

      return {
        x: group.map((n) => n.x),
        y: group.map((n) => n.y),
        text: group.map((n) => n.name),
        customdata: group.map((n) => n.url || ""),
        type: "scatter",
        mode: "markers",
        name: type,
        hovertemplate: group.map(n =>
          n.url
            ? "%{text}<br><i>Double-click to open link</i><extra></extra>"
            : "%{text}<extra></extra>"
        ),
        marker: {
          size: type === "Project" ? 22 : 14,
          color: colors[type],
        },
      };
    });

  return Plotly.react(
    "research-network",
    [edgeTrace, ...nodeTraces],
    {
      paper_bgcolor: "rgba(0,0,0,0)",
      plot_bgcolor: "rgba(0,0,0,0)",
      xaxis: { visible: false },
      yaxis: {
        visible: false,
        scaleanchor: "x",
      },
      hovermode: "closest",
      dragmode: "pan",
      showlegend: false,
      uirevision: "network",
      margin: { l: 10, r: 10, t: 10, b: 10 },
    },
    {
      responsive: true,
      scrollZoom: true,
      displaylogo: false,
    }
  );
}

// Create interactive filters
const filters = document.getElementById("network-filters");

types.forEach((type) => {
  const label = document.createElement("label");
  label.style.marginRight = "20px";
  label.style.color = colors[type];

  const checkbox = document.createElement("input");
  checkbox.type = "checkbox";
  checkbox.checked = true;

  checkbox.addEventListener("change", () => {
    if (checkbox.checked) active.add(type);
    else active.delete(type);

    drawNetwork();
  });

  label.append(checkbox, " " + type);
  filters.appendChild(label);
});

drawNetwork().then(() => {
  const graph = document.getElementById("research-network");

  graph.on("plotly_hover", (event) => {
    const point = event.points[0];
    const selected = nodes.find((n) => n.name === point.text);

    if (!selected) return;

    const connected = new Set([selected.id]);

    const selectedEdges = edges.filter(
      (e) => active.has(e.source.type) && active.has(e.target.type) && (e.source.id === selected.id || e.target.id === selected.id)
    );

    selectedEdges.forEach((e) => {
      connected.add(e.source.id);
      connected.add(e.target.id);
    });

    Plotly.restyle(
      graph,
      {
        x: [selectedEdges.flatMap((e) => [e.source.x, e.target.x, null])],
        y: [selectedEdges.flatMap((e) => [e.source.y, e.target.y, null])],
      },
      [0]
    );

    graph.data.forEach((trace, i) => {
      if (i === 0) return;

      const group = nodes.filter((n) => n.type === trace.name);

      Plotly.restyle(
        graph,
        {
          "marker.opacity": [group.map((n) => (connected.has(n.id) ? 1 : 0.08))],
        },
        [i]
      );
    });
  });

  graph.on("plotly_unhover", () => {
    drawNetwork();
  });

  graph.on("plotly_click", (event) => {
    const url = event.points[0]?.customdata;

    if (url) {
      window.open(url, "_blank", "noopener,noreferrer");
    }
  });
});
