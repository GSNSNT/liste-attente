/* =========================================================
   Liste d'attente : envoi vers un Google Form (gratuit, réponses dans un Google Sheets).
   À remplir une fois le formulaire créé (voir README) :
   ========================================================= */
const FORM = {
  action: 'https://docs.google.com/forms/d/e/1FAIpQLSfUacbq2jWtw2jJj590PzwGda6MhL4DGo6-jQgJcaerfkAgOw/formResponse',
  prenom: 'entry.1464515120', email: 'entry.23972797', age: 'entry.1613902415',
  appli: 'entry.2137834856', source: 'entry.156577139'
};

(function () {
  const $ = s => document.querySelector(s);
  const app = document.body.dataset.app;
  const source = new URLSearchParams(location.search).get('src') || 'direct';

  $('#f').addEventListener('submit', async e => {
    e.preventDefault();
    const prenom = $('#prenom').value.trim(), email = $('#email').value.trim(), age = parseInt($('#age').value, 10);
    const err = m => { $('#err').textContent = m; };
    if (!prenom) return err('Ton prénom ?');
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) return err("Cet e-mail n'a pas l'air bon.");
    if (!age || age < 10 || age > 99) return err('Ton âge ?');
    if (age < 15) return err("Moins de 15 ans : demande à un parent de t'inscrire avec son e-mail.");
    if (!$('#ok').checked) return err('Coche la case pour être prévenu.');
    err('');
    const btn = $('#go'); btn.disabled = true; btn.textContent = 'Envoi…';
    try {
      if (!FORM.action) throw new Error('formulaire pas encore relié');
      const d = new FormData();
      d.append(FORM.prenom, prenom); d.append(FORM.email, email); d.append(FORM.age, age);
      d.append(FORM.appli, app); d.append(FORM.source, source);
      await fetch(FORM.action, {method: 'POST', mode: 'no-cors', body: d});
      $('#who').textContent = prenom;
      document.body.classList.add('sent'); scrollTo({top: 0, behavior: 'smooth'});
    } catch (x) {
      err("L'envoi n'a pas marché. Réessaie dans un instant."); console.warn(x);
      btn.disabled = false; btn.textContent = 'Je m\'inscris';
    }
  });

  // Demande de suppression : arrive dans le même Google Sheets, avec Appli = SUPPRESSION-B ou SUPPRESSION-F.
  $('#delLink').addEventListener('click', e => { e.preventDefault(); $('#del').classList.add('open'); $('#delEmail').focus(); });
  $('#del').addEventListener('submit', async e => {
    e.preventDefault();
    const email = $('#delEmail').value.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) { $('#delErr').textContent = "Cet e-mail n'a pas l'air bon."; return; }
    $('#delErr').textContent = ''; $('#delGo').disabled = true;
    try {
      if (!FORM.action) throw new Error('formulaire pas encore relié');
      const d = new FormData();
      d.append(FORM.email, email); d.append(FORM.appli, 'SUPPRESSION-' + app); d.append(FORM.source, source);
      await fetch(FORM.action, {method: 'POST', mode: 'no-cors', body: d});
      $('#del').classList.add('ok');
      $('#del').innerHTML = '<p>Demande reçue. Tes données seront effacées sous 30 jours.</p>';
    } catch (x) {
      $('#delErr').textContent = "L'envoi n'a pas marché. Réessaie dans un instant."; $('#delGo').disabled = false; console.warn(x);
    }
  });

  $('#share').addEventListener('click', async () => {
    const url = location.origin + location.pathname;
    if (navigator.share) { try { await navigator.share({title: document.title, url}); } catch (_) {} }
    else { await navigator.clipboard.writeText(url); $('#share').textContent = 'Lien copié'; }
  });
})();
