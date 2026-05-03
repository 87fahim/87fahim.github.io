document.addEventListener("DOMContentLoaded", function () {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    document.body.classList.add("reduce-motion");
  }

  requestAnimationFrame(function () {
    requestAnimationFrame(function () {
      document.body.classList.add("site-loaded");
    });
  });

  function initSectionReveals() {
    var sections = document.querySelectorAll(".section:not(.hero)");
    if (document.body.classList.contains("reduce-motion")) {
      sections.forEach(function (sec) {
        sec.classList.add("is-revealed");
      });
      return;
    }
    var io = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) entry.target.classList.add("is-revealed");
        });
      },
      { rootMargin: "-5% 0px -8% 0px", threshold: 0.06 }
    );
    sections.forEach(function (sec) {
      io.observe(sec);
    });
  }
  initSectionReveals();

  const nav = document.getElementById("site-nav");
  const toggle = document.querySelector(".nav-toggle");
  const navLinks = nav ? nav.querySelectorAll("a[href^='#']") : [];

  function closeMobileNav() {
    if (!toggle || !nav) return;
    toggle.setAttribute("aria-expanded", "false");
    document.body.classList.remove("nav-open");
  }

  if (toggle && nav) {
    toggle.addEventListener("click", function () {
      const open = toggle.getAttribute("aria-expanded") === "true";
      toggle.setAttribute("aria-expanded", String(!open));
      document.body.classList.toggle("nav-open", !open);
    });
    navLinks.forEach(function (link) {
      link.addEventListener("click", closeMobileNav);
    });
  }

  function wireExperienceBulkControls() {
    var list = document.getElementById("experience-list");
    var expandBtn = document.getElementById("experience-expand-all");
    var collapseBtn = document.getElementById("experience-collapse-all");
    if (!list || !expandBtn || !collapseBtn) return;

    function allCards() {
      return list.querySelectorAll("details.exp-card");
    }

    expandBtn.addEventListener("click", function () {
      allCards().forEach(function (d) {
        d.open = true;
      });
    });

    collapseBtn.addEventListener("click", function () {
      allCards().forEach(function (d) {
        d.open = false;
      });
    });
  }
  wireExperienceBulkControls();

  fetch("./data.json")
    .then(function (res) {
      if (!res.ok) throw new Error("Failed to load data");
      return res.json();
    })
    .then(function (data) {
      var pi = data.personalInfo || {};
      var name = pi.name || "Portfolio";
      document.title = name + " · Portfolio";

      var nameEl = document.getElementById("name");
      if (nameEl) nameEl.textContent = name;

      var titleEl = document.getElementById("hero-title");
      if (titleEl) titleEl.textContent = data.title || "";

      var contactEl = document.getElementById("contact");
      if (contactEl) {
        var parts = [pi.email, pi.phone].filter(Boolean);
        if (pi.city || pi.state) parts.push([pi.city, pi.state].filter(Boolean).join(", "));
        if (pi.citizenship) parts.push(pi.citizenship);
        contactEl.textContent = parts.join(" · ");
      }

      var summary = data.summary || "";
      var summaryHero = document.getElementById("summary-hero");
      if (summaryHero) {
        var short = summary.length > 220 ? summary.slice(0, 217).trim() + "…" : summary;
        summaryHero.textContent = short;
      }
      var summarySection = document.getElementById("summary");
      if (summarySection) summarySection.textContent = summary;

      var heroPhoto = document.getElementById("hero-photo");
      var fallback = document.getElementById("hero-photo-fallback");
      var heroPath = data.heroImage;
      if (heroPhoto && fallback) {
        if (heroPath) {
          heroPhoto.onload = function () {
            heroPhoto.hidden = false;
            fallback.hidden = true;
          };
          heroPhoto.onerror = function () {
            heroPhoto.hidden = true;
            fallback.hidden = false;
          };
          heroPhoto.src = heroPath;
          heroPhoto.alt = name + " — profile photo";
          if (heroPhoto.complete && heroPhoto.naturalWidth) {
            heroPhoto.onload();
          }
        } else {
          heroPhoto.hidden = true;
          fallback.hidden = false;
        }
        var initials = name
          .split(/\s+/)
          .filter(Boolean)
          .map(function (w) {
            return w[0];
          })
          .slice(0, 2)
          .join("")
          .toUpperCase();
        fallback.textContent = initials || "?";
      }

      var socialHost = document.getElementById("hero-social");
      if (socialHost && data.social) {
        var s = data.social;
        if (s.linkedin || s.github) {
          socialHost.classList.add("hero-actions--visible");
          if (s.linkedin) {
            var a = document.createElement("a");
            a.href = s.linkedin;
            a.className = "btn btn-ghost";
            a.target = "_blank";
            a.rel = "noopener noreferrer";
            a.textContent = "LinkedIn";
            socialHost.appendChild(a);
          }
          if (s.github) {
            var g = document.createElement("a");
            g.href = s.github;
            g.className = "btn btn-ghost";
            g.target = "_blank";
            g.rel = "noopener noreferrer";
            g.textContent = "GitHub";
            socialHost.appendChild(g);
          }
        }
      }

      var skillsRoot = document.getElementById("skills-root");
      if (skillsRoot) {
        var groups = data.skillGroups;
        if (Array.isArray(groups) && groups.length) {
          var tagIndex = 0;
          groups.forEach(function (grp) {
            var title = grp.title || grp.group || "";
            var items = grp.items || grp.skills || [];
            if (!title || !items.length) return;
            var block = document.createElement("div");
            block.className = "skill-cluster";
            var h = document.createElement("h3");
            h.className = "skill-cluster-title";
            h.textContent = title;
            block.appendChild(h);
            var ul = document.createElement("ul");
            ul.className = "skill-tags";
            items.forEach(function (skill) {
              var li = document.createElement("li");
              li.textContent = skill;
              li.style.setProperty("--reveal-delay", tagIndex * 0.012 + "s");
              tagIndex += 1;
              ul.appendChild(li);
            });
            block.appendChild(ul);
            skillsRoot.appendChild(block);
          });
        } else if (Array.isArray(data.skills)) {
          var ul = document.createElement("ul");
          ul.className = "skill-tags";
          data.skills.forEach(function (skill, i) {
            var li = document.createElement("li");
            li.textContent = skill;
            li.style.setProperty("--reveal-delay", i * 0.028 + "s");
            ul.appendChild(li);
          });
          skillsRoot.appendChild(ul);
        }
      }

      var experienceList = document.getElementById("experience-list");
      if (experienceList && Array.isArray(data.workExperience)) {
        data.workExperience.forEach(function (exp, index) {
          var details = document.createElement("details");
          details.className = "exp-card";
          details.style.setProperty("--reveal-delay", index * 0.07 + "s");
          if (index === 0) details.open = true;

          var summary = document.createElement("summary");
          summary.className = "exp-card-summary";
          var summaryMain = document.createElement("div");
          summaryMain.className = "exp-card-summary-main";
          var h3 = document.createElement("h3");
          h3.className = "exp-card-role";
          h3.textContent = exp.position || "";
          var meta = document.createElement("div");
          meta.className = "exp-card-meta";
          meta.textContent = [exp.company, exp.duration].filter(Boolean).join(" · ");
          summaryMain.appendChild(h3);
          summaryMain.appendChild(meta);
          var chevron = document.createElement("span");
          chevron.className = "exp-card-chevron";
          chevron.setAttribute("aria-hidden", "true");
          summary.appendChild(summaryMain);
          summary.appendChild(chevron);
          details.appendChild(summary);

          var body = document.createElement("div");
          body.className = "exp-card-body";

          if (exp.responsibilities && exp.responsibilities.length) {
            var ul = document.createElement("ul");
            exp.responsibilities.forEach(function (resp) {
              var li = document.createElement("li");
              li.textContent = resp;
              ul.appendChild(li);
            });
            body.appendChild(ul);
          } else if (exp.details) {
            var p = document.createElement("p");
            p.textContent = exp.details;
            body.appendChild(p);
          }
          details.appendChild(body);
          experienceList.appendChild(details);
        });
      }

      var educationList = document.getElementById("education-list");
      if (educationList && Array.isArray(data.education)) {
        data.education.forEach(function (edu, i) {
          var card = document.createElement("article");
          card.className = "edu-card";
          card.style.setProperty("--reveal-delay", i * 0.08 + "s");
          var h3 = document.createElement("h3");
          h3.className = "edu-card-title";
          h3.textContent = edu.institution || "";
          card.appendChild(h3);
          if (edu.degree) {
            var p = document.createElement("p");
            p.className = "edu-card-line";
            p.textContent = edu.degree;
            card.appendChild(p);
          }
          if (edu.certificate) {
            var c = document.createElement("p");
            c.className = "edu-card-line";
            c.textContent = edu.certificate;
            card.appendChild(c);
          }
          if (edu.graduation) {
            var g = document.createElement("p");
            g.className = "edu-card-date";
            g.textContent = edu.graduation;
            card.appendChild(g);
          }
          if (edu.date) {
            var d = document.createElement("p");
            d.className = "edu-card-date";
            d.textContent = edu.date;
            card.appendChild(d);
          }
          educationList.appendChild(card);
        });
      }

      var dl = data.downloadLinks || {};
      var docBtn = document.getElementById("download-doc");
      var pdfBtn = document.getElementById("download-pdf");
      if (docBtn && dl.doc) {
        docBtn.addEventListener("click", function () {
          window.location.href = dl.doc;
        });
      }
      if (pdfBtn && dl.pdf) {
        pdfBtn.addEventListener("click", function () {
          window.location.href = dl.pdf;
        });
      }
    })
    .catch(function (err) {
      console.error(err);
      var main = document.getElementById("main");
      if (main) {
        var p = document.createElement("p");
        p.className = "load-error";
        p.setAttribute("role", "alert");
        p.textContent = "Could not load profile data. Check that data.json is available.";
        main.insertBefore(p, main.firstChild);
      }
    });
});
