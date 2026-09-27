// Fills the notebook from site.json and projects.json. PATHS edits those two
// files; nothing personal is hard-coded in the HTML beyond sensible defaults.

(async function () {
  const $ = (s) => document.querySelector(s);
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  const safeUrl = (u) => (/^(https:\/\/|mailto:|media\/|files\/)/.test(String(u || '')) ? u : '#');

  const load = (f) => fetch(f, { cache: 'no-cache' }).then((r) => (r.ok ? r.json() : null)).catch(() => null);
  const [site, proj] = await Promise.all([load('site.json'), load('projects.json')]);
  if (!site) return;

  // Hero
  $('#name').textContent = site.name;
  $('#headline').textContent = site.headline;
  $('#initials').textContent = site.initials || 'VAR';
  $('#photo-initials').textContent = site.initials || 'VAR';
  const meta = [
    ['Based in', site.location],
    ['Studying', site.education && `${site.education.degree}, ${site.education.school.split(',')[0]}`],
    ['Now', site.now],
  ].filter(([, v]) => v);
  $('#meta').innerHTML = meta.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('');
  if (site.log) $('#log-link').href = safeUrl(site.log);
  if (site.email) { $('#mail-link').href = `mailto:${site.email}`; $('#big-mail').href = `mailto:${site.email}`; $('#big-mail').textContent = site.email; }
  if (site.cv) { const cv = $('#cv-link'); cv.href = safeUrl(site.cv); cv.hidden = false; }
  $('#updated').textContent = new Date(document.lastModified).toLocaleDateString('en-GB', { month: 'short', year: 'numeric' });

  // Photo: show it if the file exists, otherwise a labelled empty frame.
  const empty = () => { $('#photo-empty').hidden = false; };
  if (site.photo) {
    const img = new Image();
    img.alt = site.photoAlt || 'Profile picture';
    img.width = 400; img.height = 500; img.decoding = 'async';
    img.onload = () => $('.frame').appendChild(img);
    img.onerror = empty;
    img.src = safeUrl(site.photo);
  } else empty();

  // Work
  const list = (proj && proj.projects) || [];
  $('#projects').innerHTML = list.length
    ? list.map((p, i) => `
      <article class="project reveal">
        <div class="fig mono">Fig. ${String(i + 1).padStart(2, '0')}</div>
        <div class="p-main">
          <div class="p-head">
            <h3>${esc(p.title)}</h3>
            ${p.status ? `<span class="status ${/progress/i.test(p.status) ? 'wip' : ''}">${esc(p.status)}</span>` : ''}
            ${p.draft ? '<span class="status draft">Draft entry</span>' : ''}
          </div>
          <p class="summary">${esc(p.summary)}</p>
          ${p.result ? `<p class="result"><span class="mono">Result</span>${esc(p.result)}</p>` : ''}
          <div class="p-foot">
            <ul class="tags">${(p.tags || []).map((t) => `<li>${esc(t)}</li>`).join('')}</ul>
            <div class="p-links">${(p.links || []).map((l) => `<a href="${esc(safeUrl(l.url))}" rel="noopener noreferrer" target="_blank">${esc(l.label)} <span aria-hidden="true">↗</span></a>`).join('')}</div>
          </div>
        </div>
        ${p.date ? `<div class="p-date mono">${esc(p.date)}</div>` : ''}
      </article>`).join('')
    : `<div class="empty"><p>The first main project is being built right now.</p><p class="mono dim">Until then, the build log shows the working: <a href="${esc(safeUrl(site.log))}">paths-log</a></p></div>`;

  // Skills
  $('#skill-list').innerHTML = (site.skills || []).map((g) => `
    <div class="skill-row reveal ${/learning/i.test(g.group) ? 'learning' : ''}"><dt class="mono">${esc(g.group)}</dt><dd>${g.items.map((x) => `<span>${esc(x)}</span>`).join('')}</dd></div>`).join('');

  // Experience
  $('#exp-list').innerHTML = (site.experience || []).map((e) => `
    <li class="reveal"><span class="when mono">${esc(e.when)}</span><div><h3>${esc(e.role)} <span class="org">· ${esc(e.org)}</span></h3><p>${esc(e.text)}</p></div></li>`).join('');

  // About and education
  $('#about-text').innerHTML = (site.about || []).map((p) => `<p>${esc(p)}</p>`).join('');
  if (site.education) {
    const ed = site.education;
    $('#edu').innerHTML = `<p class="mono dim">Education</p><p class="edu-school">${esc(ed.school)}</p><p>${esc(ed.degree)}</p><p class="mono dim">${esc(ed.years)}${ed.grade ? ` · ${esc(ed.grade)}` : ''}</p>`;
  }

  // Contact
  const links = [
    site.github && ['GitHub', site.github],
    site.linkedin && ['LinkedIn', site.linkedin],
    site.log && ['Build log', site.log],
    site.cv && ['Résumé', site.cv],
  ].filter(Boolean);
  $('#links').innerHTML = links.map(([k, u]) => `<li><a href="${esc(safeUrl(u))}" rel="noopener noreferrer" target="_blank"><span class="mono dim">${esc(k)}</span>${esc(u.replace(/^https:\/\/(www\.)?/, ''))}</a></li>`).join('');
  $('#foot-name').textContent = `© ${new Date().getFullYear()} ${site.name}`;
  document.title = `${site.name} · Robotics and AI`;

  // Gentle reveal as sections scroll in.
  if (!matchMedia('(prefers-reduced-motion: reduce)').matches && 'IntersectionObserver' in window) {
    const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px' });
    document.querySelectorAll('.reveal').forEach((el) => io.observe(el));
  } else document.querySelectorAll('.reveal').forEach((el) => el.classList.add('in'));
})();
