---
layout: page
permalink: /network/
title: Network
description: Explore my research and scientific collaborations.
nav: false
---

<div id="network-filters"></div>
<div id="research-network" style="width:100%; height:600px;"></div>

<script src="https://cdn.plot.ly/plotly-3.0.1.min.js"></script>
<script src="https://cdn.jsdelivr.net/npm/d3@7"></script>

<script>
  const networkData = {{ site.data.network | jsonify }};
</script>

<script src="{{ '/assets/js/research-network.js' | relative_url }}"></script>

{% assign categories = "Project,Publication,Co-author" | split: "," %}

{% for category in categories %}
  <h2>{{ category }}s</h2>

  {% assign items = site.data.network.nodes | where: "type", category | sort: "name" %}

  <ul>
    {% for item in items %}
      <li>
        {% if item.url %}
          <a href="{{ item.url }}">{{ item.name }}</a>
        {% else %}
          {{ item.name }}
        {% endif %}
      </li>
    {% endfor %}
  </ul>
{% endfor %}
