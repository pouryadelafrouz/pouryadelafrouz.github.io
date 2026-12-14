const nodes = networkData.nodes;
const edges = networkData.edges;

const colors = {
  "Project": "#0072B2",
  "Publication": "#E69F00",
  "Co-author": "#009E73"
};

const types = Object.keys(colors);
const active = new Set(types);
const graph = document.getElementById("research-network");

// Transparency of unrelated nodes and edges
const fadedOpacity = 0.08;

// Calculate network layout
const simulation = d3.forceSimulation(nodes)
  .force("link", d3.forceLink(edges)
    .id(d => d.id)
    .distance(100))
  .force("charge", d3.forceManyBody().strength(-250))
  .force("center", d3.forceCenter(0, 0))
  .force("collision", d3.forceCollide(25))
  .stop();

simulation.tick(300);

// Create edge trace
function createEdgeTrace(group, opacity) {
  return {
    x: group.flatMap(e => [
      e.source.x, e.target.x, null
    ]),
    y: group.flatMap(e => [
      e.source.y, e.target.y, null
    ]),
    type: "scatter",
    mode: "lines",
    line: {
      color: "#999999",
      width: 1.5
    },
    opacity: opacity,
    hoverinfo: "skip",
    showlegend: false
  };
}

// Draw network
function drawNetwork() {
  const visibleEdges = edges.filter(e =>
    active.has(e.source.type) &&
    active.has(e.target.type)
  );

  const edgeTraces = [
    createEdgeTrace(visibleEdges, 0.6),
    createEdgeTrace([], fadedOpacity)
  ];

  const nodeTraces = types
    .filter(type => active.has(type))
    .map(type => {
      const group = nodes.filter(n => n.type === type);

      return {
        x: group.map(n => n.x),
        y: group.map(n => n.y),
        text: group.map(n => n.name),
        customdata: group.map(n => [
          n.id,
          n.url || "",
          n.description || ""
        ]),
        type: "scatter",
        mode: "markers",
        name: type,
        hovertemplate: group.map(n =>
          "<b>%{text}</b><br>" +
          type +
          (n.description ? "<br>%{customdata[2]}" : "") +
          (n.url ? "<br><i>Click to open link</i>" : "") +
          "<extra></extra>"
        ),
        marker: {
          size: type === "Project" ? 22 : 14,
          color: colors[type],
          opacity: group.map(() => 1)
        }
      };
    });

  return Plotly.react(
    graph,
    [...edgeTraces, ...nodeTraces],
    {
      paper_bgcolor: "rgba(0,0,0,0)",
      plot_bgcolor: "rgba(0,0,0,0)",
      xaxis: {
        visible: false
      },
      yaxis: {
        visible: false,
        scaleanchor: "x"
      },
      hovermode: "closest",
      dragmode: "pan",
      showlegend: false,
      uirevision: "network",
      margin: {
        l: 10,
        r: 10,
        t: 10,
        b: 10
      }
    },
    {
      responsive: true,
      scrollZoom: true,
      displaylogo: false
    }
  );
}

// Create category filters
const filters = document.getElementById("network-filters");

types.forEach(type => {
  const label = document.createElement("label");

  label.style.marginRight = "20px";
  label.style.color = colors[type];
  label.style.cursor = "pointer";

  const checkbox = document.createElement("input");

  checkbox.type = "checkbox";
  checkbox.checked = true;

  checkbox.addEventListener("change", () => {
    if (checkbox.checked) {
      active.add(type);
    } else {
      active.delete(type);
    }

    drawNetwork();
  });

  label.append(checkbox, " " + type);
  filters.appendChild(label);
});

// Initialize network and interactions
drawNetwork().then(() => {

  // Highlight hovered node and its connections
  graph.on("plotly_hover", event => {
    const point = event.points[0];
    const selectedId = point.customdata?.[0];

    if (!selectedId) return;

    const connected = new Set([selectedId]);

    const visibleEdges = edges.filter(e =>
      active.has(e.source.type) &&
      active.has(e.target.type)
    );

    const selectedEdges = visibleEdges.filter(e =>
      e.source.id === selectedId ||
      e.target.id === selectedId
    );

    const unrelatedEdges = visibleEdges.filter(e =>
      e.source.id !== selectedId &&
      e.target.id !== selectedId
    );

    selectedEdges.forEach(e => {
      connected.add(e.source.id);
      connected.add(e.target.id);
    });

    // Highlight connected edges
    Plotly.restyle(graph, {
      x: [selectedEdges.flatMap(e => [
        e.source.x, e.target.x, null
      ])],
      y: [selectedEdges.flatMap(e => [
        e.source.y, e.target.y, null
      ])],
      opacity: 1
    }, [0]);

    // Fade unrelated edges
    Plotly.restyle(graph, {
      x: [unrelatedEdges.flatMap(e => [
        e.source.x, e.target.x, null
      ])],
      y: [unrelatedEdges.flatMap(e => [
        e.source.y, e.target.y, null
      ])],
      opacity: fadedOpacity
    }, [1]);

    // Fade unrelated nodes
    graph.data.forEach((trace, i) => {
      if (i < 2) return;

      Plotly.restyle(graph, {
        "marker.opacity": [
          trace.customdata.map(d =>
            connected.has(d[0]) ? 1 : fadedOpacity
          )
        ]
      }, [i]);
    });

    graph.style.cursor = point.customdata[1]
      ? "pointer"
      : "default";
  });

  // Restore network when cursor leaves node
  graph.on("plotly_unhover", () => {
    graph.style.cursor = "default";
    drawNetwork();
  });

  // Open link with a single click
  graph.on("plotly_click", event => {
    const url = event.points[0]?.customdata?.[1];

    if (url) {
      window.open(url, "_blank", "noopener,noreferrer");
    }
  });
});
