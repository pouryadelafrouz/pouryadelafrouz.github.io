---
layout: page
permalink: /network/
title: Network
description: Explore my research and scientific collaborations.
nav: false
---

---

layout: page
permalink: /network/
title: Network
description: Explore my research and scientific collaborations.
nav: true
nav_order: 6
---

<div id="network-filters"></div>
<div id="network-selectors"></div>
<div id="research-network" style="width:100%; height:600px;"></div>

<link href="https://cdn.jsdelivr.net/npm/select2@4.1.0-rc.0/dist/css/select2.min.css" rel="stylesheet">

<script src="https://code.jquery.com/jquery-3.7.1.min.js"></script>
<script src="https://cdn.jsdelivr.net/npm/select2@4.1.0-rc.0/dist/js/select2.min.js"></script>
<script src="https://cdn.plot.ly/plotly-3.0.1.min.js"></script>
<script src="https://cdn.jsdelivr.net/npm/d3@7"></script>

<script>
  const networkData = {{ site.data.network | jsonify }};
</script>

<script src="{{ '/assets/js/research-network.js' | relative_url }}"></script>

<style>
  #network-selectors {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
    gap: 15px;
    margin-top: 15px;
  }

  #network-selectors label {
    display: block;
    font-weight: 600;
    margin-bottom: 5px;
  }

  .select2-container--default .select2-selection--multiple,
  .select2-dropdown {
    background-color: var(--global-bg-color);
    color: var(--global-text-color);
  }

  .select2-container--default .select2-selection__choice {
    background-color: var(--global-bg-color);
    color: var(--global-text-color);
  }

  .select2-search__field {
    color: var(--global-text-color);
  }
</style>
