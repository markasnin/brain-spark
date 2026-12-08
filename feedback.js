/* The dashboard and family page share one letterbox implementation. */
(() => {
  for (const box of document.querySelectorAll('[data-feedback-box]')) {
    box.innerHTML = `<details class="feedback-box">
      <summary><span aria-hidden="true">📮</span> תיבת הצעות ודיווחים</summary>
      <form>
        <label>על מה תרצו לכתוב?
          <select name="kind" required>
            <option value="">בחרו נושא</option>
            <option value="bug">דיווח על תקלה במשחק</option>
            <option value="problem">דיווח על בעיה אחרת</option>
            <option value="idea">הצעה לשיפור</option>
            <option value="other">משהו אחר</option>
          </select>
        </label>
        <label>ההודעה שלכם<textarea name="message" dir="auto" rows="5" maxlength="2000" required></textarea></label>
        <button type="submit">שליחת ההודעה</button>
        <output role="status" aria-live="polite"></output>
      </form></details>`;
    const form = box.querySelector('form');
    const message = form.elements.message;
    const status = form.querySelector('output');
    const announce = text => { status.textContent = text; localizeSubtree(status); };
    let confirmationTimer;
    message.oninput = () => message.setCustomValidity('');
    form.onsubmit = async event => {
      event.preventDefault();
      if (form.dataset.sending) return;
      const body = message.value.trim();
      if (!body) {
        message.setCustomValidity(interfaceText('כתבו הודעה לפני השליחה'));
        message.reportValidity();
        return;
      }
      clearTimeout(confirmationTimer);
      const controls = Array.from(form.querySelectorAll('button,select,textarea'));
      form.dataset.sending = 'true';
      controls.forEach(control => control.disabled = true);
      announce('שולחים את ההודעה…');
      try {
        await window.saveFeedback(form.elements.kind.value, body, document.documentElement.lang);
        form.reset();
        announce('תודה! ההודעה התקבלה.');
        confirmationTimer = setTimeout(() => { status.textContent = ''; }, 5000);
      } catch {
        announce('ההודעה לא נשלחה. נסו שוב.');
      } finally {
        delete form.dataset.sending;
        controls.forEach(control => control.disabled = false);
      }
    };
    localizeSubtree(box);
  }
})();
