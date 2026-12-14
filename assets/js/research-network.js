const nodes = networkData.nodes;
const edges = networkData.edges;

const colors = {
  Project: "#0072B2",
  Publication: "#E69F00",
  "Co-author": "#009E73",
};

const types = Object.keys(colors);
const active = new Set(types);
const selected = new Set();

const graph = document.getElementById("research-network");
const fadedOpacity = 0.08;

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

// Get visible edges
function getVisibleEdges() {
  return edges.filter((e) => active.has(e.source.type) && active.has(e.target.type));
}

// Create edge trace
function createEdgeTrace(group, opacity) {
  return {
    x: group.flatMap((e) => [e.source.x, e.target.x, null]),
    y: group.flatMap((e) => [e.source.y, e.target.y, null]),
    type: "scatter",
    mode: "lines",
    line: {
      color: "#999999",
      width: 1.5,
    },
    opacity: opacity,
    hoverinfo: "skip",
    showlegend: false,
  };
}

// Identify selected nodes and their neighbors
function getNeighborhood(ids) {
  const visibleEdges = getVisibleEdges();

  // Find the neighborhood of each selected node
  const neighborhoods = [...ids].map(id => {
    const neighbors = new Set([id]);

    visibleEdges.forEach(e => {
      if (e.source.id === id) neighbors.add(e.target.id);
      if (e.target.id === id) neighbors.add(e.source.id);
    });

    return neighbors;
  });

  // Find the intersection of all neighborhoods
  const common = new Set(
    [...(neighborhoods[0] || [])].filter(id =>
      neighborhoods.every(group => group.has(id))
    )
  );

  // Keep selected nodes visible
  const connected = new Set([...ids, ...common]);

  const highlightedEdges = visibleEdges.filter(e =>
    connected.has(e.source.id) &&
    connected.has(e.target.id)
  );

  const unrelatedEdges = visibleEdges.filter(e =>
    !highlightedEdges.includes(e)
  );

  return {
    connected,
    highlightedEdges,
    unrelatedEdges
  };
}

// Get selections from enabled categories
function getActiveSelections() {
  return new Set(nodes.filter((n) => selected.has(n.id) && active.has(n.type)).map((n) => n.id));
}

// Draw network
function drawNetwork() {
  const ids = getActiveSelections();
  const filtering = ids.size > 0;

  const neighborhood = getNeighborhood(ids);

  const edgeTraces = [
    createEdgeTrace(filtering ? neighborhood.highlightedEdges : getVisibleEdges(), filtering ? 1 : 0.6),
    createEdgeTrace(filtering ? neighborhood.unrelatedEdges : [], fadedOpacity),
  ];

  const nodeTraces = types
    .filter((type) => active.has(type))
    .map((type) => {
      const group = nodes.filter((n) => n.type === type);

      return {
        x: group.map((n) => n.x),
        y: group.map((n) => n.y),
        text: group.map((n) => n.name),

        customdata: group.map((n) => [n.id, n.url || "", n.description || ""]),

        type: "scatter",
        mode: "markers",
        name: type,

        hovertemplate: group.map(
          (n) =>
            "<b>%{text}</b><br>" +
            type +
            (n.description ? "<br>%{customdata[2]}" : "") +
            (n.url ? "<br><i>Click to open link</i>" : "") +
            "<extra></extra>"
        ),

        marker: {
          size: type === "Project" ? 22 : 14,
          color: colors[type],
          opacity: group.map((n) => (!filtering || neighborhood.connected.has(n.id) ? 1 : fadedOpacity)),
        },
      };
    });

  return Plotly.react(
    graph,
    [...edgeTraces, ...nodeTraces],
    {
      paper_bgcolor: "rgba(0,0,0,0)",
      plot_bgcolor: "rgba(0,0,0,0)",

      xaxis: {
        visible: false,
      },

      yaxis: {
        visible: false,
        scaleanchor: "x",
      },

      hovermode: "closest",
      dragmode: "pan",
      showlegend: false,
      uirevision: "network",

      margin: {
        l: 10,
        r: 10,
        t: 10,
        b: 10,
      },
    },
    {
      responsive: true,
      scrollZoom: true,
      displaylogo: false,
    }
  );
}

// Highlight nodes without rebuilding the plot
function highlightNodes(ids) {
  const filtering = ids.size > 0;
  const neighborhood = getNeighborhood(ids);

  const highlighted = filtering ? neighborhood.highlightedEdges : getVisibleEdges();

  const unrelated = filtering ? neighborhood.unrelatedEdges : [];

  Plotly.restyle(
    graph,
    {
      x: [highlighted.flatMap((e) => [e.source.x, e.target.x, null]), unrelated.flatMap((e) => [e.source.x, e.target.x, null])],

      y: [highlighted.flatMap((e) => [e.source.y, e.target.y, null]), unrelated.flatMap((e) => [e.source.y, e.target.y, null])],

      opacity: [filtering ? 1 : 0.6, fadedOpacity],
    },
    [0, 1]
  );

  graph.data.forEach((trace, i) => {
    if (i < 2) return;

    Plotly.restyle(
      graph,
      {
        "marker.opacity": [trace.customdata.map((d) => (!filtering || neighborhood.connected.has(d[0]) ? 1 : fadedOpacity))],
      },
      [i]
    );
  });
}

// Create category checkboxes
const filters = document.getElementById("network-filters");

types.forEach((type) => {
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

  label.append(checkbox, " " + type + "s");
  filters.appendChild(label);
});

// Create searchable multi-select dropdowns
const selectors = document.getElementById("network-selectors");

types.forEach((type) => {
  const container = document.createElement("div");

  const label = document.createElement("label");
  label.textContent = type + "s";
  label.style.color = colors[type];

  const select = document.createElement("select");
  select.multiple = true;
  select.style.width = "100%";

  const group = nodes.filter((n) => n.type === type);

  group.forEach((node) => {
    const option = document.createElement("option");

    option.value = node.id;
    option.textContent = node.name;

    select.appendChild(option);
  });

  container.append(label, select);
  selectors.appendChild(container);

  $(select).select2({
    placeholder: "Select " + type.toLowerCase() + "s",
    allowClear: true,
    closeOnSelect: false,
    width: "100%",
  });

  $(select).on("change", function () {
    // Remove previous selections for this category
    group.forEach((n) => selected.delete(n.id));

    // Add current selections
    ($(this).val() || []).forEach((id) => {
      const node = group.find((n) => String(n.id) === id);
      if (node) selected.add(node.id);
    });

    highlightNodes(getActiveSelections());
  });
});

// Add reset button
const reset = document.createElement("button");

reset.textContent = "Clear selections";
reset.className = "btn btn-sm btn-outline-secondary";
reset.style.marginTop = "15px";

reset.addEventListener("click", () => {
  selected.clear();

  $("#network-selectors select").val(null).trigger("change");

  highlightNodes(new Set());
});

selectors.after(reset);

// Initialize network interactions
drawNetwork().then(() => {
  // Temporarily highlight hovered node
  graph.on("plotly_hover", (event) => {
    const point = event.points[0];
    const id = point.customdata?.[0];

    if (id == null) return;

    highlightNodes(new Set([id]));
  });

  // Restore dropdown selections after hovering
  graph.on("plotly_unhover", () => {
    highlightNodes(getActiveSelections());
  });

  // Open links with a single click
  graph.on("plotly_click", (event) => {
    const url = event.points[0]?.customdata?.[1];

    if (url) {
      window.open(url, "_blank", "noopener,noreferrer");
    }
  });
});
