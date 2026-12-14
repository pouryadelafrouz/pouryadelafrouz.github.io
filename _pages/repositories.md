---
layout: page
permalink: /repositories/
title: Repositories
nav: true
published: true
nav_order: 6
---

{% if site.data.repositories.github_users %}

## GitHub users


<div class="repositories d-flex flex-wrap flex-md-row flex-column justify-content-between align-items-center">
  {% for user in site.data.repositories.github_users %}
    <img class="only-light" src="https://github-readme-stats.vercel.app/api?username={{ user }}&hide_rank=true&show_icons=true&theme=default" alt="GitHub Stats">
    <img class="only-dark" src="https://github-readme-stats.vercel.app/api?username={{ user }}&hide_rank=true&show_icons=true&theme=dark" alt="GitHub Stats">
  {% endfor %}
</div>


---

{% if site.repo_trophies.enabled %}
{% for user in site.data.repositories.github_users %}
{% if site.data.repositories.github_users.size > 1 %}

  <h4>{{ user }}</h4>
  {% endif %}
  <div class="repositories d-flex flex-wrap flex-md-row flex-column justify-content-between align-items-center">
  {% include repository/repo_trophies.liquid username=user %}
  </div>

---

{% endfor %}
{% endif %}
{% endif %}

{% if site.data.repositories.github_repos %}

## GitHub Repositories

<div class="repositories d-flex flex-wrap flex-md-row flex-column justify-content-between align-items-center">
  {% for repo in site.data.repositories.github_repos %}
    {% include repository/repo.liquid repository=repo %}
  {% endfor %}
</div>
{% endif %}
