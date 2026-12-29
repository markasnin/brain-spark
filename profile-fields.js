// ══════════════════════════════════════════════
// profile-fields.js
// Handles: gender selection, email (optional), terms & conditions
// Used in: registration form + parent settings
// ══════════════════════════════════════════════

// ── Gender options ──────────────────────────────
window.GENDER_OPTIONS = [
  { value: 'boy',   label: 'ילד',           emoji: '👦' },
  { value: 'girl',  label: 'ילדה',          emoji: '👧' },
  { value: 'other', label: 'לא רוצה להגיד', emoji: '🌟' },
];

// ── Render gender picker (returns HTML string) ──
window.renderGenderPicker = function(idPrefix, selectedValue = '') {
  return `
    <div class="gender-picker" id="${idPrefix}GenderPicker">
      ${window.GENDER_OPTIONS.map(opt => `
        <button type="button"
          class="gender-btn${selectedValue === opt.value ? ' selected' : ''}"
          data-value="${opt.value}"
          onclick="selectGender('${idPrefix}', '${opt.value}')"
          aria-pressed="${selectedValue === opt.value}">
          <span class="gender-emoji">${opt.emoji}</span>
          <span class="gender-label">${opt.label}</span>
        </button>
      `).join('')}
    </div>
  `;
};

// ── Select a gender in a picker ─────────────────
window.selectGender = function(idPrefix, value) {
  const picker = document.getElementById(idPrefix + 'GenderPicker');
  if (!picker) return;
  picker.querySelectorAll('.gender-btn').forEach(btn => {
    const isSelected = btn.dataset.value === value;
    btn.classList.toggle('selected', isSelected);
    btn.setAttribute('aria-pressed', isSelected);
  });
};

// ── Get selected gender from a picker ───────────
window.getSelectedGender = function(idPrefix) {
  const picker = document.getElementById(idPrefix + 'GenderPicker');
  if (!picker) return '';
  const sel = picker.querySelector('.gender-btn.selected');
  return sel ? sel.dataset.value : '';
};
