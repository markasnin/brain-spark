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
        <div class="feedback-tools"><button type="button" data-mark="**" aria-label="מודגש"><b>B</b></button><button type="button" data-mark="_" aria-label="נטוי"><i>I</i></button></div>
        <div class="feedback-preview" data-no-translate dir="auto" hidden></div>
        <label>צירוף קובץ (PNG, JPG, PDF · 5 MB)<input type="file" accept=".png,.jpg,.jpeg,.pdf,image/png,image/jpeg,application/pdf"></label>
        <button type="submit">שליחת ההודעה</button>
        <output role="status" aria-live="polite"></output>
      </form></details>`;
    const form = box.querySelector('form');
    const message = form.elements.message;
    const status = form.querySelector('output');
    const announce = text => { status.textContent = text; localizeSubtree(status); };
    let confirmationTimer;
    const picker = form.querySelector('input[type=file]');
    const preview = form.querySelector('.feedback-preview');
    function refreshPreview() {
      message.setCustomValidity('');
      preview.replaceChildren();
      const parts = message.value.split(/(\*\*[^*]+\*\*|_[^_]+_)/g);
      preview.hidden = parts.length === 1;
      parts.forEach((part, index) => {
        if (index % 2 === 0) return preview.append(part);
        const bold = part.startsWith('**');
        const node = document.createElement(bold ? 'strong' : 'em');
        node.textContent = part.slice(bold ? 2 : 1, bold ? -2 : -1);
        preview.append(node);
      });
    }
    form.onreset = () => { preview.hidden = true; preview.replaceChildren(); picker.setCustomValidity(''); };
    message.oninput = refreshPreview;
    for (const button of form.querySelectorAll('[data-mark]')) button.onclick = () => {
      const mark = button.dataset.mark;
      const start = message.selectionStart, end = message.selectionEnd;
      if (message.value.length + 2 * mark.length > message.maxLength) return;
      message.setRangeText(mark + message.value.slice(start,end) + mark, start,end);
      message.focus(); message.setSelectionRange(start + mark.length,end + mark.length);
      refreshPreview();
    };
    picker.onchange = () => picker.setCustomValidity('');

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
      const file = picker.files[0];
      const controls = Array.from(form.querySelectorAll('button,select,textarea,input'));
      form.dataset.sending = 'true';
      controls.forEach(control => control.disabled = true);
      announce('שולחים את ההודעה…');
      try {
        let type;
        if (file) {
          const bytes = new Uint8Array(await file.slice(0,8).arrayBuffer());
          const head = Array.from(bytes, n => n.toString(16).padStart(2,'0')).join('');
          if (/\.png$/i.test(file.name) && head === '89504e470d0a1a0a') type = 'image/png';
          if (/\.jpe?g$/i.test(file.name) && head.startsWith('ffd8ff')) type = 'image/jpeg';
          if (/\.pdf$/i.test(file.name) && head.startsWith('255044462d')) type = 'application/pdf';
          if (!type || file.size > 5 * 1024 * 1024) {
            announce('בחרו קובץ PNG, JPG או PDF עד 5 MB');
            return;
          }
        }
        await window.saveFeedback(form.elements.kind.value, body, document.documentElement.lang,file,type);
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
