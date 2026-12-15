/* ==========================================================================
   FICHES.JS — Compétences, Stages Banque Extérieure d'Algérie, Projets, Technologies,
   Tableau de Synthèse E5 affiché directement sur le site & Modales.
   ========================================================================== */

(function () {
  "use strict";

  const STORAGE_SKILLS_KEY = "cherif_rami_skills_v2";

  const SKILL_LEVELS = {
    "": { label: "SISR", width: 100, badge: "badge-cyan", unconfigured: true },
    "Notions": { label: "Notions", width: 30, badge: "badge-blue", unconfigured: false },
    "En acquisition": { label: "En acquisition", width: 55, badge: "badge-violet", unconfigured: false },
    "Pratique régulière": { label: "Pratique régulière", width: 78, badge: "badge-cyan", unconfigured: false },
    "Maîtrisé": { label: "Maîtrisé", width: 95, badge: "badge-emerald", unconfigured: false }
  };

  function getUtils() { return window.PortfolioUtils; }
  function esc(str) { return getUtils().escapeHtml(str); }
  function toast(msg) { getUtils().showToast(msg); }
  function cfg() { return getUtils().getEffectiveConfig(); }

  /* ========================================================================
     MODALES & LIGHTBOX ZOOM IMAGES
     ======================================================================== */
  function ensureModalRoot() {
    let backdrop = document.getElementById("global-modal-backdrop");
    if (!backdrop) {
      backdrop = document.createElement("div");
      backdrop.id = "global-modal-backdrop";
      backdrop.className = "modal-backdrop";
      backdrop.setAttribute("role", "dialog");
      backdrop.setAttribute("aria-modal", "true");
      backdrop.innerHTML = `<div class="modal-dialog" id="global-modal-dialog"></div>`;
      document.body.appendChild(backdrop);

      backdrop.addEventListener("click", (e) => {
        if (e.target === backdrop) closeModal();
      });

      document.addEventListener("keydown", (e) => {
        if (e.key === "Escape" && backdrop.classList.contains("open")) closeModal();
      });
    }
    return backdrop;
  }

  function openModal(htmlContent) {
    const backdrop = ensureModalRoot();
    const dialog = document.getElementById("global-modal-dialog");
    dialog.innerHTML = htmlContent;
    backdrop.classList.add("open");
    document.body.style.overflow = "hidden";

    const closeBtns = dialog.querySelectorAll("[data-close-modal]");
    closeBtns.forEach((btn) => btn.addEventListener("click", closeModal));
    if (closeBtns[0]) closeBtns[0].focus();
  }

  function closeModal() {
    const backdrop = document.getElementById("global-modal-backdrop");
    if (backdrop) backdrop.classList.remove("open");
    document.body.style.overflow = "";
  }

  function openLightbox(src, caption) {
    const imgSrc = getUtils().normalizeAssetPath(src);
    openModal(`
      <div class="modal-header">
        <div>
          <span class="badge badge-cyan">Aperçu détaillé</span>
          <h3 style="margin-top:8px;">${esc(caption)}</h3>
        </div>
        <button type="button" class="modal-close" data-close-modal aria-label="Fermer">&times;</button>
      </div>
      <div style="text-align:center;">
        <img src="${esc(imgSrc)}" alt="${esc(caption)}" style="max-width:100%;max-height:72vh;border-radius:12px;border:1px solid var(--border-glow);">
      </div>
      <div style="display:flex;justify-content:flex-end;margin-top:16px;" class="no-print">
        <button type="button" class="btn btn-sm btn-primary" data-close-modal>Fermer</button>
      </div>
    `);
  }

  function findFicheById(ficheId) {
    const c = cfg();
    if (!c) return null;
    const all = [...c.stage1.fiches, ...c.stage2.fiches, ...c.projets];
    return all.find((f) => f.id === ficheId) || null;
  }

  function openFicheModal(fiche) {
    if (!fiche) return;
    const norm = getUtils().normalizeAssetPath;

    const capturesHtml = (fiche.captures || []).map((cap) => {
      const s = norm(cap.src);
      return `
        <div class="capture-thumb" data-lightbox-src="${esc(s)}" data-lightbox-cap="${esc(cap.legende)}">
          <img src="${esc(s)}" alt="${esc(cap.legende)}">
          <div class="capture-caption">${esc(cap.legende)}</div>
        </div>
      `;
    }).join("");

    const iosHtml = fiche.commandesExemple ? `
      <div class="fiche-block full">
        <h4>Documentation technique — ${esc(fiche.commandesExempleTitle || "Commandes de référence")}</h4>
        <div class="ios-block">
          <div class="ios-block-head">
            <span>CLI / Configuration</span>
            <button type="button" class="btn btn-sm btn-outline" data-copy-cmd>Copier</button>
          </div>
          <pre><code>${esc(fiche.commandesExemple)}</code></pre>
        </div>
      </div>
    ` : "";

    const illustrationHtml = fiche.illustration ? `
      <div class="fiche-block full">
        <h4>Schéma / Illustration technique</h4>
        <div class="schema-frame">
          <img src="${esc(norm(fiche.illustration))}" alt="Illustration ${esc(fiche.titre)}" data-lightbox-src="${esc(norm(fiche.illustration))}" data-lightbox-cap="${esc(fiche.titre)}">
        </div>
      </div>
    ` : "";

    openModal(`
      <div class="modal-header">
        <div>
          <div style="display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin-bottom:8px;">
            <span class="badge badge-cyan">${esc(fiche.numero)}</span>
            ${fiche.categorie ? `<span class="badge badge-violet">${esc(fiche.categorie)}</span>` : ""}
          </div>
          <h2>${esc(fiche.titre)}</h2>
        </div>
        <button type="button" class="modal-close" data-close-modal aria-label="Fermer">&times;</button>
      </div>

      <div class="fiche-detail-grid">
        <div class="fiche-block">
          <h4>Contexte</h4>
          <p>${esc(fiche.contexte)}</p>
        </div>
        <div class="fiche-block">
          <h4>Besoin</h4>
          <p>${esc(fiche.besoin || "Service opérationnel")}</p>
        </div>
        <div class="fiche-block">
          <h4>Objectifs</h4>
          <ul>${(fiche.objectifs || []).map((o) => `<li>${esc(o)}</li>`).join("")}</ul>
        </div>
        <div class="fiche-block">
          <h4>Environnement technique</h4>
          <p>${esc(fiche.environnement)}</p>
        </div>
        <div class="fiche-block">
          <h4>Matériel</h4>
          <p>${esc(fiche.materiel || "Postes et équipements réseau")}</p>
        </div>
        <div class="fiche-block">
          <h4>Logiciels</h4>
          <p>${esc(fiche.logiciels || "Outils systèmes et réseau")}</p>
        </div>
        <div class="fiche-block full">
          <h4>Étapes de réalisation</h4>
          <ol>${(fiche.etapes || []).map((s) => `<li>${esc(s)}</li>`).join("")}</ol>
        </div>
        ${iosHtml}
        ${illustrationHtml}
        <div class="fiche-block">
          <h4>Tests</h4>
          <p>${esc(fiche.tests || "Tests fonctionnels effectués")}</p>
        </div>
        <div class="fiche-block">
          <h4>Résultats</h4>
          <p>${esc(fiche.resultats)}</p>
        </div>
        <div class="fiche-block">
          <h4>Difficultés</h4>
          <p>${esc(fiche.difficultes)}</p>
        </div>
        <div class="fiche-block">
          <h4>Solutions</h4>
          <p>${esc(fiche.solutions)}</p>
        </div>
        <div class="fiche-block full">
          <h4>Compétences BTS SIO mobilisées</h4>
          <div style="display:flex;flex-wrap:wrap;gap:8px;margin-top:6px;">
            ${(fiche.competencesBts || []).map((c) => `<span class="badge badge-blue">${esc(c)}</span>`).join("")}
          </div>
        </div>
        ${capturesHtml ? `
          <div class="fiche-block full">
            <h4>Illustrations &amp; Captures</h4>
            <div class="capture-gallery">${capturesHtml}</div>
          </div>
        ` : ""}
      </div>

      <div style="display:flex;justify-content:flex-end;gap:10px;margin-top:22px;" class="no-print">
        <button type="button" class="btn btn-sm btn-primary" data-close-modal>Fermer</button>
      </div>
    `);

    const dialog = document.getElementById("global-modal-dialog");
    dialog.querySelectorAll("[data-lightbox-src]").forEach((el) => {
      el.addEventListener("click", () => openLightbox(el.getAttribute("data-lightbox-src"), el.getAttribute("data-lightbox-cap")));
    });
    const copyBtn = dialog.querySelector("[data-copy-cmd]");
    if (copyBtn && fiche.commandesExemple) {
      copyBtn.addEventListener("click", () => {
        if (navigator.clipboard) navigator.clipboard.writeText(fiche.commandesExemple);
        toast("Commandes copiées dans le presse-papiers !");
      });
    }
  }

  /* ========================================================================
     1. PAGE COMPÉTENCES (7 catégories, recherche, niveaux modifiables sans jaune)
     ======================================================================== */
  function loadSavedSkills() {
    try { return JSON.parse(localStorage.getItem(STORAGE_SKILLS_KEY) || "{}"); } catch { return {}; }
  }

  function initCompetencesPage() {
    const container = document.getElementById("competences-container");
    const filterBar = document.getElementById("competences-filters");
    const searchInput = document.getElementById("competences-search");
    if (!container) return;

    const categories = cfg().competencesCategories;
    let activeCat = "all";
    let query = "";
    let editMode = false;

    if (filterBar) {
      filterBar.innerHTML = `
        <button type="button" class="filter-btn active" data-cat="all">Toutes (7 pôles)</button>
        ${categories.map((c) => `<button type="button" class="filter-btn" data-cat="${esc(c.id)}">${esc(c.titre)}</button>`).join("")}
      `;
      filterBar.addEventListener("click", (e) => {
        const btn = e.target.closest("[data-cat]");
        if (!btn) return;
        activeCat = btn.getAttribute("data-cat");
        filterBar.querySelectorAll(".filter-btn").forEach((b) => b.classList.toggle("active", b === btn));
        render();
      });
    }

    if (searchInput) {
      searchInput.addEventListener("input", (e) => {
        query = e.target.value.trim().toLowerCase();
        render();
      });
    }

    const toggleBtn = document.getElementById("btn-toggle-skill-edit");
    const resetBtn = document.getElementById("btn-reset-skills");

    if (toggleBtn) {
      toggleBtn.addEventListener("click", () => {
        editMode = !editMode;
        container.classList.toggle("skill-edit-active", editMode);
        toggleBtn.textContent = editMode ? "Terminer" : "Ajuster les niveaux";
        toggleBtn.classList.toggle("btn-primary", editMode);
        toggleBtn.classList.toggle("btn-outline", !editMode);
      });
    }

    if (resetBtn) {
      resetBtn.addEventListener("click", () => {
        localStorage.removeItem(STORAGE_SKILLS_KEY);
        render();
        toast("Niveaux réinitialisés.");
      });
    }

    function render() {
      const saved = loadSavedSkills();
      const visibleCats = activeCat === "all" ? categories : categories.filter((c) => c.id === activeCat);
      let renderedBlocks = 0;

      container.innerHTML = visibleCats.map((cat) => {
        const items = cat.items.filter((i) => !query || i.nom.toLowerCase().includes(query) || i.desc.toLowerCase().includes(query));
        if (!items.length) return "";
        renderedBlocks++;

        const cards = items.map((item) => {
          const val = Object.prototype.hasOwnProperty.call(saved, item.id) ? saved[item.id] : (item.niveau || "");
          const meta = SKILL_LEVELS[val] || SKILL_LEVELS[""];

          return `
            <article class="glass-card skill-card reveal is-visible">
              <div class="skill-card-head">
                <h3>${esc(item.nom)}</h3>
                ${val ? `<span class="badge ${meta.badge}" data-badge="${esc(item.id)}">${esc(meta.label)}</span>` : ""}
              </div>
              <p class="skill-desc">${esc(item.desc)}</p>
              ${!meta.unconfigured ? `
                <div class="progress-track">
                  <div class="progress-fill" data-bar="${esc(item.id)}" style="width:${meta.width}%"></div>
                </div>
              ` : ""}
              <div class="skill-level-select">
                <label for="sel-${esc(item.id)}" class="mono" style="font-size:0.74rem;color:var(--cyan);">Niveau :</label>
                <select id="sel-${esc(item.id)}" class="form-control" style="padding:6px 10px;font-size:0.82rem;" data-skill-select="${esc(item.id)}">
                  <option value="" ${val === "" ? "selected" : ""}>Standard</option>
                  <option value="Notions" ${val === "Notions" ? "selected" : ""}>Notions</option>
                  <option value="En acquisition" ${val === "En acquisition" ? "selected" : ""}>En acquisition</option>
                  <option value="Pratique régulière" ${val === "Pratique régulière" ? "selected" : ""}>Pratique régulière</option>
                  <option value="Maîtrisé" ${val === "Maîtrisé" ? "selected" : ""}>Maîtrisé</option>
                </select>
              </div>
            </article>
          `;
        }).join("");

        return `
          <section class="skill-category-block">
            <div class="category-heading">
              <div class="category-icon">${getUtils().getIcon(cat.icone)}</div>
              <div>
                <h2>${esc(cat.titre)}</h2>
                <span class="mono" style="font-size:0.78rem;color:var(--text-muted);">${items.length} compétence(s)</span>
              </div>
            </div>
            <div class="grid-3">${cards}</div>
          </section>
        `;
      }).join("");

      if (!renderedBlocks) {
        container.innerHTML = `<div class="glass-card"><p style="color:var(--text-secondary);">Aucune compétence ne correspond à « ${esc(query)} ».</p></div>`;
      }
      container.classList.toggle("skill-edit-active", editMode);
    }

    container.addEventListener("change", (e) => {
      const sel = e.target.closest("[data-skill-select]");
      if (!sel) return;
      const id = sel.getAttribute("data-skill-select");
      const val = sel.value;
      const saved = loadSavedSkills();
      if (!val) delete saved[id];
      else saved[id] = val;
      localStorage.setItem(STORAGE_SKILLS_KEY, JSON.stringify(saved));
      render();
      toast("Niveau mis à jour.");
    });

    render();
  }

  /* ========================================================================
     2. PAGES STAGES BEA & PROJETS
     ======================================================================== */
  function renderFichesCollection(fiches, targetEl, searchInputEl, filterBarEl) {
    if (!targetEl) return;
    const allTechs = ["Toutes", ...new Set(fiches.flatMap((f) => f.technologies || []))];
    let activeTech = "Toutes";
    let query = "";

    if (filterBarEl) {
      filterBarEl.innerHTML = allTechs
        .map((t) => `<button type="button" class="filter-btn ${t === "Toutes" ? "active" : ""}" data-tech="${esc(t)}">${esc(t)}</button>`)
        .join("");
      filterBarEl.addEventListener("click", (e) => {
        const btn = e.target.closest("[data-tech]");
        if (!btn) return;
        activeTech = btn.getAttribute("data-tech");
        filterBarEl.querySelectorAll(".filter-btn").forEach((b) => b.classList.toggle("active", b === btn));
        render();
      });
    }

    if (searchInputEl) {
      searchInputEl.addEventListener("input", (e) => {
        query = e.target.value.trim().toLowerCase();
        render();
      });
    }

    function render() {
      const list = fiches.filter((f) => {
        const matchTech = activeTech === "Toutes" || (f.technologies || []).includes(activeTech);
        const hay = `${f.titre} ${f.contexte} ${(f.technologies || []).join(" ")} ${(f.resumeActions || []).join(" ")}`.toLowerCase();
        const matchQuery = !query || hay.includes(query);
        return matchTech && matchQuery;
      });

      if (!list.length) {
        targetEl.innerHTML = `<div class="glass-card" style="grid-column:1/-1;"><p style="color:var(--text-secondary);">Aucune réalisation ne correspond à votre recherche ou filtre.</p></div>`;
        return;
      }

      targetEl.innerHTML = list.map((f) => `
        <article class="glass-card interactive fiche-card reveal is-visible">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;">
            <span class="fiche-number">${esc(f.numero)}</span>
            ${f.estPersonnalisee ? '<span class="badge badge-emerald">Ajout</span>' : ""}
          </div>
          <h3>${esc(f.titre)}</h3>
          <p style="font-size:0.88rem;color:var(--text-secondary);">${esc(f.contexte)}</p>
          <ul class="fiche-list-preview">
            ${(f.resumeActions || []).map((a) => `<li>${esc(a)}</li>`).join("")}
          </ul>
          <div class="fiche-tags">
            ${(f.technologies || []).map((t) => `<span class="badge badge-cyan">${esc(t)}</span>`).join("")}
          </div>
          <button type="button" class="btn btn-outline btn-sm" data-open-fiche="${esc(f.id)}">
            Consulter la fiche complète
          </button>
        </article>
      `).join("");
    }

    targetEl.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-open-fiche]");
      if (!btn) return;
      openFicheModal(findFicheById(btn.getAttribute("data-open-fiche")));
    });

    render();
  }

  function initStageOrProjects(pageId) {
    const c = cfg();
    if (!c) return;

    const searchInput = document.getElementById("realisations-search");
    const filterBar = document.getElementById("realisations-tech-filters");
    const fichesGrid = document.getElementById("fiches-grid");

    if (pageId === "stage1") {
      const e = c.stage1.entreprise;
      const box = document.getElementById("stage-company-info");
      if (box) {
        box.innerHTML = `
          <div class="grid-2">
            <div class="glass-card hud-corners">
              <div style="display:flex;justify-content:space-between;align-items:center;gap:12px;margin-bottom:14px;flex-wrap:wrap;">
                <h2>Banque Extérieure d’Algérie</h2>
                <span class="badge badge-cyan">Alger • Algérie</span>
              </div>
              ${e.logo ? `
                <div style="background:#ffffff;padding:12px 16px;border-radius:12px;margin-bottom:16px;display:inline-block;border:1px solid var(--border-glow);">
                  <img src="${esc(getUtils().normalizeAssetPath(e.logo))}" alt="Logo Banque Extérieure d'Algérie" style="max-height:70px;width:auto;display:block;">
                </div>
              ` : ""}
              <p style="color:var(--text-secondary);font-size:0.9rem;margin-bottom:12px;">${esc(e.presentationGenerale)}</p>
              <ul class="fiche-list-preview" style="gap:7px;margin-bottom:12px;">
                ${(e.servicesBanque || []).map((s) => `<li>${esc(s)}</li>`).join("")}
              </ul>
              <p style="color:var(--text-secondary);font-size:0.88rem;">${esc(e.reseauAgences)}</p>
            </div>
            <div class="glass-card hud-corners">
              <h2 style="margin-bottom:12px;">Service d'accueil &amp; Cadre</h2>
              <ul class="fiche-list-preview" style="gap:9px;margin-bottom:14px;">
                <li><strong>Entreprise :</strong> ${esc(e.nom)}</li>
                <li><strong>Service :</strong> ${esc(e.service)}</li>
                <li><strong>Lieu :</strong> ${esc(e.lieu)}</li>
                <li><strong>Période :</strong> ${esc(e.periode)}</li>
              </ul>
              <p style="color:var(--text-secondary);font-size:0.91rem;margin-bottom:12px;">${esc(e.contexteBancaire)}</p>
              <p style="color:#93c5fd;font-size:0.84rem;padding:10px 12px;border-radius:8px;background:rgba(59,130,246,0.08);border:1px solid rgba(59,130,246,0.28);">
                ${esc(e.confidentialite)}
              </p>
            </div>
          </div>
        `;
      }
      renderFichesCollection(c.stage1.fiches, fichesGrid, searchInput, filterBar);
    }

    if (pageId === "stage2") {
      const e = c.stage2.entreprise;
      const box = document.getElementById("stage-company-info");
      if (box) {
        box.innerHTML = `
          <div class="grid-2">
            <div class="glass-card hud-corners">
              <div style="display:flex;justify-content:space-between;align-items:center;gap:12px;margin-bottom:14px;flex-wrap:wrap;">
                <h2>Banque Extérieure d’Algérie</h2>
                <span class="badge badge-violet">Stage 2 • Cisco &amp; Réseaux</span>
              </div>
              ${e.logo ? `
                <div style="background:#ffffff;padding:12px 16px;border-radius:12px;margin-bottom:16px;display:inline-block;border:1px solid var(--border-glow);">
                  <img src="${esc(getUtils().normalizeAssetPath(e.logo))}" alt="Logo Banque Extérieure d'Algérie" style="max-height:70px;width:auto;display:block;">
                </div>
              ` : ""}
              <p style="color:var(--text-secondary);font-size:0.9rem;margin-bottom:12px;">${esc(e.presentationGenerale)}</p>
              <ul class="fiche-list-preview" style="gap:7px;margin-bottom:12px;">
                ${(e.servicesBanque || []).map((s) => `<li>${esc(s)}</li>`).join("")}
              </ul>
              <p style="color:var(--text-secondary);font-size:0.88rem;">${esc(e.reseauAgences)}</p>
            </div>
            <div class="glass-card hud-corners">
              <h2 style="margin-bottom:12px;">Service d'accueil &amp; Cadre technique</h2>
              <ul class="fiche-list-preview" style="gap:9px;margin-bottom:14px;">
                <li><strong>Entreprise :</strong> ${esc(e.nom)}</li>
                <li><strong>Service :</strong> ${esc(e.service)}</li>
                <li><strong>Lieu :</strong> ${esc(e.lieu)}</li>
                <li><strong>Période :</strong> ${esc(e.periode)}</li>
              </ul>
              <p style="color:var(--text-secondary);font-size:0.91rem;margin-bottom:12px;">${esc(e.contexte)}</p>
              <p style="color:#93c5fd;font-size:0.84rem;padding:10px 12px;border-radius:8px;background:rgba(59,130,246,0.08);border:1px solid rgba(59,130,246,0.28);">
                ${esc(e.confidentialite)}
              </p>
            </div>
          </div>
        `;
      }
      renderFichesCollection(c.stage2.fiches, fichesGrid, searchInput, filterBar);
    }

    if (pageId === "projets") {
      renderFichesCollection(c.projets, fichesGrid, searchInput, filterBar);
    }

    document.querySelectorAll("[data-gallery-zoom]").forEach((el) => {
      el.addEventListener("click", () => {
        openLightbox(el.getAttribute("data-gallery-zoom"), el.getAttribute("data-gallery-title") || "Aperçu");
      });
    });
  }

  /* ========================================================================
     3. TECHNOLOGIES
     ======================================================================== */
  function initTechnologiesPage() {
    const grid = document.getElementById("tech-gallery-grid");
    const filters = document.getElementById("tech-filters");
    const search = document.getElementById("tech-search");
    if (!grid) return;

    const tools = cfg().technologies;
    const domains = ["Tous", ...new Set(tools.map((t) => t.domaine))];
    let current = "Tous";
    let query = "";

    if (filters) {
      filters.innerHTML = domains
        .map((d) => `<button type="button" class="filter-btn ${d === "Tous" ? "active" : ""}" data-domain="${esc(d)}">${esc(d)}</button>`)
        .join("");
      filters.addEventListener("click", (e) => {
        const btn = e.target.closest("[data-domain]");
        if (!btn) return;
        current = btn.getAttribute("data-domain");
        filters.querySelectorAll(".filter-btn").forEach((b) => b.classList.toggle("active", b === btn));
        render();
      });
    }

    if (search) {
      search.addEventListener("input", (e) => {
        query = e.target.value.trim().toLowerCase();
        render();
      });
    }

    function render() {
      const list = tools.filter((t) => {
        const matchD = current === "Tous" || t.domaine === current;
        const matchQ = !query || `${t.nom} ${t.presentation} ${t.utilisation} ${t.domaine}`.toLowerCase().includes(query);
        return matchD && matchQ;
      });
      grid.innerHTML = list.map((t) => `
        <article class="glass-card interactive tech-card reveal is-visible">
          <div class="tech-card-head">
            <img src="../assets/logos/${esc(t.logo)}" alt="Logo ${esc(t.nom)}" class="tech-logo">
            <div>
              <h3>${esc(t.nom)}</h3>
              <span class="badge badge-cyan" style="margin-top:4px;">${esc(t.domaine)}</span>
            </div>
          </div>
          <p style="color:var(--text-secondary);font-size:0.88rem;"><strong>Présentation :</strong> ${esc(t.presentation)}</p>
          <p style="color:#cbd5e1;font-size:0.88rem;"><strong>Utilisation :</strong> ${esc(t.utilisation)}</p>
        </article>
      `).join("") || `<div class="glass-card"><p style="color:var(--text-secondary);">Aucune technologie trouvée.</p></div>`;
    }
    render();
  }

  /* ========================================================================
     4. TABLEAU DE SYNTHÈSE E5 (Affiché directement sur le site + fiches cliquables)
     ======================================================================== */
  function initSynthesePage() {
    const tbody = document.getElementById("e5-table-body");
    const cardsBox = document.getElementById("e5-cards-breakdown");
    if (!tbody) return;
    const rows = cfg().syntheseE5;

    tbody.innerHTML = rows.map((row) => {
      const linked = (row.realisationsIds || []).map((id) => findFicheById(id)).filter(Boolean);
      const realText = linked.length
        ? linked.map((f) => f.titre).join(" • ")
        : row.projet;

      return `
        <tr data-e5-code="${esc(row.code)}" tabindex="0">
          <td class="e5-code">${esc(row.code)}</td>
          <td>
            <strong>${esc(row.intitule)}</strong>
            <div style="font-size:0.81rem;color:var(--text-secondary);margin-top:4px;">${esc(row.definition)}</div>
          </td>
          <td>${esc(realText)}</td>
          <td><span class="badge badge-blue">${esc(row.stage)}</span></td>
          <td>${esc(row.projet)}</td>
          <td>${esc(row.outils)}</td>
          <td>${esc(row.preuves)}</td>
          <td><span class="badge badge-cyan">${esc(row.mobilisation)}</span></td>
        </tr>
      `;
    }).join("");

    if (cardsBox) {
      cardsBox.innerHTML = rows.map((row) => {
        const linked = (row.realisationsIds || []).map((id) => findFicheById(id)).filter(Boolean);
        const btns = linked.map((f) => `<button type="button" class="btn btn-sm btn-outline" data-open-linked="${esc(f.id)}">${esc(f.titre)}</button>`).join("");
        return `
          <article class="glass-card hud-corners reveal is-visible" style="display:flex;flex-direction:column;gap:12px;">
            <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;">
              <span class="badge badge-cyan">${esc(row.code)}</span>
              <span class="badge badge-blue">${esc(row.mobilisation)}</span>
            </div>
            <h3>${esc(row.intitule)}</h3>
            <p style="font-size:0.88rem;color:var(--text-secondary);">${esc(row.definition)}</p>
            <div style="font-size:0.85rem;color:#cbd5e1;">
              <strong>Contexte :</strong> ${esc(row.stage)}<br>
              <strong>Outils :</strong> ${esc(row.outils)}<br>
              <strong>Preuves :</strong> ${esc(row.preuves)}
            </div>
            ${btns ? `<div style="display:flex;flex-wrap:wrap;gap:8px;margin-top:auto;">${btns}</div>` : ""}
          </article>
        `;
      }).join("");

      cardsBox.addEventListener("click", (e) => {
        const btn = e.target.closest("[data-open-linked]");
        if (btn) openFicheModal(findFicheById(btn.getAttribute("data-open-linked")));
      });
    }

    function showDetail(code) {
      const row = rows.find((r) => r.code === code);
      if (!row) return;
      const linked = (row.realisationsIds || []).map((id) => findFicheById(id)).filter(Boolean);

      const linksHtml = linked.length
        ? linked.map((f) => `
            <div class="fiche-block" style="display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap;">
              <div>
                <span class="badge badge-cyan">${esc(f.numero)}</span>
                <strong style="display:block;margin-top:6px;">${esc(f.titre)}</strong>
              </div>
              <button type="button" class="btn btn-sm btn-outline" data-open-linked="${esc(f.id)}">Ouvrir la fiche</button>
            </div>
          `).join("")
        : `<div class="fiche-block">
             <p>${esc(row.preuves)}</p>
             <div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:12px;">
               <a href="projets.html" class="btn btn-sm btn-outline">Voir les Projets</a>
               <a href="contact.html" class="btn btn-sm btn-outline">Voir CV &amp; Contact</a>
             </div>
           </div>`;

      openModal(`
        <div class="modal-header">
          <div>
            <span class="badge badge-cyan">${esc(row.code)} — Référentiel BTS SIO Bloc 1</span>
            <h2 style="margin-top:8px;">${esc(row.intitule)}</h2>
          </div>
          <button type="button" class="modal-close" data-close-modal aria-label="Fermer">&times;</button>
        </div>
        <p style="color:var(--text-secondary);margin-bottom:16px;">${esc(row.definition)}</p>
        <div class="fiche-detail-grid" style="margin-bottom:18px;">
          <div class="fiche-block"><h4>Stage concerné</h4><p>${esc(row.stage)}</p></div>
          <div class="fiche-block"><h4>Projet associé</h4><p>${esc(row.projet)}</p></div>
          <div class="fiche-block"><h4>Outils mobilisés</h4><p>${esc(row.outils)}</p></div>
          <div class="fiche-block"><h4>Niveau de mobilisation</h4><p>${esc(row.mobilisation)}</p></div>
          <div class="fiche-block full"><h4>Preuves</h4><p>${esc(row.preuves)}</p></div>
        </div>
        <h3 style="margin-bottom:12px;">Fiches &amp; réalisations associées</h3>
        <div style="display:flex;flex-direction:column;gap:10px;">${linksHtml}</div>
        <div style="display:flex;justify-content:flex-end;margin-top:18px;" class="no-print">
          <button type="button" class="btn btn-sm btn-primary" data-close-modal>Fermer</button>
        </div>
      `);

      const dialog = document.getElementById("global-modal-dialog");
      dialog.querySelectorAll("[data-open-linked]").forEach((btn) => {
        btn.addEventListener("click", () => openFicheModal(findFicheById(btn.getAttribute("data-open-linked"))));
      });
    }

    tbody.addEventListener("click", (e) => {
      const tr = e.target.closest("tr[data-e5-code]");
      if (tr) showDetail(tr.getAttribute("data-e5-code"));
    });

    tbody.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        const tr = e.target.closest("tr[data-e5-code]");
        if (tr) { e.preventDefault(); showDetail(tr.getAttribute("data-e5-code")); }
      }
    });
  }

  /* ========================================================================
     6. CONTACT
     ======================================================================== */
  function initContactPage() {
    const form = document.getElementById("contact-form");
    if (!form) return;
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const nom = document.getElementById("contact-nom").value.trim();
      const email = document.getElementById("contact-email").value.trim();
      const sujet = document.getElementById("contact-sujet").value.trim();
      const msg = document.getElementById("contact-message").value.trim();
      if (!nom || !email || !msg) { toast("Veuillez remplir les champs obligatoires."); return; }
      const targetEmail = cfg().profil.email || "cheriframi700@gmail.com";
      window.location.href = `mailto:${encodeURIComponent(targetEmail)}?subject=${encodeURIComponent(sujet || "Contact Portfolio BTS SIO SISR — Cherif Rami")}&body=${encodeURIComponent(`De : ${nom} (${email})\n\n${msg}`)}`;
      toast("Ouverture de votre messagerie...");
    });
  }

  window.PortfolioFiches = {
    openModal,
    closeModal,
    openLightbox,
    openFicheModal,
    findFicheById,
    refreshCurrentPage: () => {
      const p = document.body.getAttribute("data-page");
      if (p === "competences") initCompetencesPage();
      if (p === "stage1" || p === "stage2" || p === "projets") initStageOrProjects(p);
      if (p === "technologies") initTechnologiesPage();
      if (p === "synthese") initSynthesePage();
    }
  };

  document.addEventListener("DOMContentLoaded", () => {
    const page = document.body.getAttribute("data-page");
    if (page === "competences") initCompetencesPage();
    if (page === "stage1" || page === "stage2" || page === "projets") initStageOrProjects(page);
    if (page === "technologies") initTechnologiesPage();
    if (page === "synthese") initSynthesePage();
    if (page === "contact") initContactPage();
  });
})();
