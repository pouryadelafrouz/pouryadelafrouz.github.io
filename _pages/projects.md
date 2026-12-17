---
layout: page
title: Projects
permalink: /projects/
description: A growing collection of your cool projects.
nav: true
published: true
nav_order: 2
display_categories: [work, fun]
horizontal: false
---

<script src="https://3Dmol.org/build/3Dmol-min.js"></script>

<div id="viewer"
     style="width: 100%; height: 450px; position: relative;">
</div>


<div style="text-align: right;">
    <button class="btn btn-outline-primary"
            onclick="
                viewer.setStyle({}, {});
                const colors = ['blue', 'orange', 'green', 'red', 'purple'];
                colors.forEach((color, i) => {
                    viewer.setStyle(
                        {predicate: atom => atom.b === i + 1},
                        {stick: {color: color}}
                    );
                });
                viewer.render();">
        Whole genome
    </button>

    <button class="btn btn-outline-primary"
            onclick="
                viewer.setStyle({}, {});
                viewer.setStyle(
                    {predicate: atom => atom.b === 2},
                    {stick: {color: 'orange'}}
                );
                viewer.render();">
        One chromosome
    </button>
</div>


<script>
const viewer = $3Dmol.createViewer("viewer", {
    backgroundAlpha: 0
});

fetch("{{ '/assets/pdb/test5ecDNA.pdb' | relative_url }}")
    .then(response => response.text())
    .then(data => {
        viewer.addModel(data, "pdb");

        viewer.setStyle({}, {
            stick: {
                colorscheme: {
                    prop: "b",
                    map: {
                        1: "blue",
                        2: "orange",
                        3: "green",
                        4: "red",
                        5: "purple"
                    }
                }
            }
        });

        viewer.zoomTo();
        viewer.render();
    });
</script>

A major focus of my research is three-dimensional (3D) genome organization. I develop and apply computational approaches to reconstruct genome structures and identify the physical and molecular mechanisms governing chromosome folding. My work has explored bacterial chromosome organization in Escherichia coli, chromatin–nuclear lamina interactions, and the relationship between 3D genome architecture and gene regulation.

More recently, my research has expanded toward mitochondrial genomics and epigenetics, investigating mitochondrial DNA (mtDNA) organization, genomic instability, and epigenetic modifications. By combining computational modeling with Oxford Nanopore sequencing, I study mitochondrial DNA methylation patterns and their potential associations with aging and cancer.

I also investigate telomere biology, using long-read sequencing and computational approaches to characterize telomere length, chromosome-arm-specific variation, and associated epigenetic features.

Explore my [Research & Collaboration Network]({{ '/network/' | relative_url }}) to discover connections between my projects, publications, and co-authors.

{% comment %}

<!-- pages/projects.md -->
<div class="projects">
{% if site.enable_project_categories and page.display_categories %}
  <!-- Display categorized projects -->
  {% for category in page.display_categories %}
  <a id="{{ category }}" href=".#{{ category }}">
    <h2 class="category">{{ category }}</h2>
  </a>
  {% assign categorized_projects = site.projects | where: "category", category %}
  {% assign sorted_projects = categorized_projects | sort: "importance" %}
  <!-- Generate cards for each project -->
  {% if page.horizontal %}
  <div class="container">
    <div class="row row-cols-1 row-cols-md-2">
    {% for project in sorted_projects %}
      {% include projects_horizontal.liquid %}
    {% endfor %}
    </div>
  </div>
  {% else %}
  <div class="row row-cols-1 row-cols-md-3">
    {% for project in sorted_projects %}
      {% include projects.liquid %}
    {% endfor %}
  </div>
  {% endif %}
  {% endfor %}

{% else %}

<!-- Display projects without categories -->

{% assign sorted_projects = site.projects | sort: "importance" %}

  <!-- Generate cards for each project -->

{% if page.horizontal %}

  <div class="container">
    <div class="row row-cols-1 row-cols-md-2">
    {% for project in sorted_projects %}
      {% include projects_horizontal.liquid %}
    {% endfor %}
    </div>
  </div>
  {% else %}
  <div class="row row-cols-1 row-cols-md-3">
    {% for project in sorted_projects %}
      {% include projects.liquid %}
    {% endfor %}
  </div>
  {% endif %}
{% endif %}
</div>

{% endcomment %}
