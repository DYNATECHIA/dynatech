/* ══════════════════════════════════════
   CHRIST-BENI KOMBA — script.js
   Fichier JS externe lié à index.html
══════════════════════════════════════ */

/* ── 1. SCROLL REVEAL ── */
const observer = new IntersectionObserver(entries => {
  entries.forEach(el => {
    if (el.isIntersecting) el.target.classList.add('on');
  });
}, { threshold: 0.1 });

document.querySelectorAll('.rev').forEach(el => observer.observe(el));

/* ── 2. NAV — opaque au scroll ── */
window.addEventListener('scroll', () => {
  document.getElementById('nav').style.background =
    window.scrollY > 60 ? 'rgba(8,10,20,0.97)' : 'rgba(8,10,20,0.8)';
});

/* ── 3. MENU BURGER MOBILE ── */
const burger    = document.getElementById('burger');
const navMobile = document.getElementById('nav-mobile');

if (burger && navMobile) {
  burger.addEventListener('click', () => {
    navMobile.classList.toggle('open');
  });
  // Fermer le menu en cliquant sur un lien
  navMobile.querySelectorAll('a').forEach(a => {
    a.addEventListener('click', () => navMobile.classList.remove('open'));
  });
}

/* ── 4. FORMULAIRE — Validation + Envoi Formspree ── */
const form = document.getElementById('contact-form');

if (form) {
  form.addEventListener('submit', async function(e) {
    e.preventDefault();

    // --- Validation des champs obligatoires ---
    const requiredFields = form.querySelectorAll('[required]');
    let hasError = false;

    requiredFields.forEach(field => {
      const parent = field.closest('.fg');
      field.classList.remove('invalid');

      if (!field.value.trim() || (field.tagName === 'SELECT' && field.value === '')) {
        field.classList.add('invalid');
        hasError = true;
      } else {
        field.classList.remove('invalid');
      }
    });

    if (hasError) {
      // Scroll vers le premier champ en erreur
      const firstInvalid = form.querySelector('.invalid');
      if (firstInvalid) {
        firstInvalid.scrollIntoView({ behavior: 'smooth', block: 'center' });
        firstInvalid.focus();
      }
      return; // Stopper l'envoi
    }

    // --- Envoi via Formspree ---
    const btn = form.querySelector('.btn-send');
    const successMsg = form.querySelector('.form-success');

    btn.disabled = true;
    btn.textContent = '⏳ Envoi en cours…';

    const data = new FormData(form);

    try {
      const response = await fetch(form.action, {
        method: 'POST',
        body: data,
        headers: { 'Accept': 'application/json' }
      });

      if (response.ok) {
        // Succès
        btn.style.display = 'none';
        if (successMsg) successMsg.style.display = 'block';
        form.reset();
        // Remettre le bouton après 6 secondes
        setTimeout(() => {
          btn.style.display = 'block';
          btn.disabled = false;
          btn.textContent = '🚀 Envoyer — Je veux commencer !';
          if (successMsg) successMsg.style.display = 'none';
        }, 6000);
      } else {
        throw new Error('Erreur serveur');
      }
    } catch (err) {
      btn.disabled = false;
      btn.textContent = '❌ Erreur — Réessayez ou appelez directement';
      btn.style.background = '#cc3300';
      setTimeout(() => {
        btn.textContent = '🚀 Envoyer — Je veux commencer !';
        btn.style.background = '';
      }, 4000);
    }
  });

  // Enlever l'état invalide dès que l'utilisateur tape
  form.querySelectorAll('input, textarea, select').forEach(field => {
    field.addEventListener('input', () => field.classList.remove('invalid'));
    field.addEventListener('change', () => field.classList.remove('invalid'));
  });
}

/* ══════════════════════════════════════
   PAGE INSCRIPTION — script.js
   Logique formulaire + paiement MTN
══════════════════════════════════════ */

// Vérifier qu'on est sur la page inscription
if (document.getElementById('modal-paiement')) {

  let formationSelectee = null;

  // Sélection d'une formation
  window.selectFormation = function(card) {
    document.querySelectorAll('.formation-card').forEach(c => c.classList.remove('selected'));
    card.classList.add('selected');
    formationSelectee = {
      nom:   card.dataset.nom,
      prix:  parseInt(card.dataset.prix),
      devis: card.dataset.devis === '1'
    };

    // Mise à jour récapitulatif
    const recap   = document.getElementById('recap-content');
    const total   = document.getElementById('recap-total');
    const montant = document.getElementById('recap-montant');

    recap.innerHTML = `
      <div class="recap-row">
        <span class="lbl">Formation</span>
        <span class="val">${formationSelectee.nom}</span>
      </div>
      <div class="recap-row">
        <span class="lbl">Format</span>
        <span class="val">Présentiel · Brazzaville</span>
      </div>
    `;

    if (formationSelectee.devis) {
      montant.textContent   = 'Sur devis';
      montant.style.fontSize = '1.1rem';
    } else {
      montant.textContent   = formationSelectee.prix.toLocaleString('fr-FR') + ' FCFA';
      montant.style.fontSize = '1.5rem';
    }
    total.style.display = 'flex';

    // Étapes visuelles
    const s1 = document.getElementById('step1');
    s1.classList.remove('active');
    s1.classList.add('done');
    s1.querySelector('.step-num').textContent = '✓';
    document.getElementById('step2').classList.add('active');
  };

  // Générer référence unique
  function genRef() {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    let ref = 'CBK-';
    for (let i = 0; i < 6; i++) ref += chars[Math.floor(Math.random() * chars.length)];
    return ref;
  }

  // Valider et ouvrir le modal paiement
  window.validerInscription = function() {
    if (!formationSelectee) {
      alert('⚠️ Veuillez d\'abord sélectionner une formation.');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    const prenom = document.getElementById('f-prenom');
    const nom    = document.getElementById('f-nom');
    const tel    = document.getElementById('f-tel');
    let ok = true;

    [prenom, nom, tel].forEach(f => {
      f.classList.remove('invalid');
      if (!f.value.trim()) { f.classList.add('invalid'); ok = false; }
    });

    if (!ok) {
      document.querySelector('.form-inscrip').scrollIntoView({ behavior: 'smooth', block: 'center' });
      return;
    }

    [prenom, nom, tel].forEach(f =>
      f.addEventListener('input', () => f.classList.remove('invalid'), { once: true })
    );

    // Référence unique
    const ref = genRef();
    document.getElementById('ref-code').textContent    = ref;
    document.getElementById('succes-ref').textContent  = 'REF : ' + ref;

    // Remplir modal
    if (formationSelectee.devis) {
      document.getElementById('modal-montant').textContent = 'Sur devis';
      document.getElementById('modal-montant').style.color = 'var(--amber)';
    } else {
      document.getElementById('modal-montant').textContent =
        formationSelectee.prix.toLocaleString('fr-FR') + ' FCFA';
    }
    document.getElementById('modal-formation-name').textContent = formationSelectee.nom;

    // Lien WhatsApp pré-rempli
    const msg = encodeURIComponent(
      `Bonjour Christ-Beni ! 👋\n\nJe viens de m'inscrire à la formation :\n📚 *${formationSelectee.nom}*\n` +
      (formationSelectee.devis ? '' : `💰 Montant : *${formationSelectee.prix.toLocaleString('fr-FR')} FCFA*\n`) +
      `📌 Référence : *${ref}*\n\nNom : ${prenom.value} ${nom.value}\nTél : ${tel.value}\n\nCi-joint la capture d'écran du paiement MTN MoMo. ✅`
    );
    document.getElementById('btn-whatsapp').href = `https://wa.me/242065881603?text=${msg}`;

    // Ouvrir modal
    document.getElementById('modal-paiement').classList.add('open');
    document.body.style.overflow = 'hidden';

    // Étapes
    const s2 = document.getElementById('step2');
    s2.classList.remove('active');
    s2.classList.add('done');
    s2.querySelector('.step-num').textContent = '✓';
    document.getElementById('step3').classList.add('active');
  };

  // Fermer modal
  window.fermerModal = function() {
    document.getElementById('modal-paiement').classList.remove('open');
    document.body.style.overflow = '';
    document.getElementById('ecran-paiement').style.display = 'none';
    document.getElementById('ecran-succes').classList.add('show');
    const s3 = document.getElementById('step3');
    s3.classList.remove('active');
    s3.classList.add('done');
    s3.querySelector('.step-num').textContent = '✓';
  };

  // Fermer en cliquant l'overlay
  document.getElementById('modal-paiement').addEventListener('click', function(e) {
    if (e.target === this) fermerModal();
  });

  // Copier numéro MTN
  window.copierNumero = function(el) {
    navigator.clipboard.writeText('+242065881603').then(() => {
      el.innerHTML = '✅ Copié ! <span class="copy-icon">📋</span>';
      setTimeout(() => {
        el.innerHTML = '+242 06 588 16 03 <span class="copy-icon">📋</span>';
      }, 2000);
    });
  };
}
