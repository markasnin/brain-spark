/* The dashboard and family page share one letterbox implementation. */
(() => {
  for (const box of document.querySelectorAll('[data-feedback-box]')) {
    box.innerHTML = `<p class="beta-note">BrainSpark עדיין בגרסת בטא.</p>
    <details class="feedback-box">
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
        <label for="message-${box.closest('.scr').id}">ההודעה שלכם</label>
        <div class="feedback-editor">
          <div class="feedback-tools" role="group" aria-label="עיצוב טקסט">
            <button type="button" data-mark="**" title="מודגש" aria-label="מודגש"><b>B</b></button>
            <button type="button" data-mark="_" title="נטוי" aria-label="נטוי"><i>I</i></button>
          </div>
          <textarea id="message-${box.closest('.scr').id}" name="message" dir="auto" rows="5" maxlength="2000" required></textarea>
          <div class="feedback-preview" data-no-translate dir="auto" hidden></div>
        </div>
        <label class="feedback-upload">
          <span aria-hidden="true" class="feedback-clip">📎</span>
          <span><strong>צירוף קובץ</strong><small dir="ltr">PNG · JPG · PDF / 750 KiB</small></span>
          <input type="file" accept=".png,.jpg,.jpeg,.pdf,image/png,image/jpeg,application/pdf" aria-label="צירוף קובץ">
        </label>
        <div class="feedback-file" hidden><bdi data-no-translate></bdi><button type="button" aria-label="הסרת הקובץ">×</button></div>
        <button type="submit">שליחת ההודעה</button>
        <output role="status" aria-live="polite"></output>
      </form></details>`;
    const form = box.querySelector('form');
    const message = form.elements.message;
    const status = form.querySelector('output');
    const announce = text => { status.textContent = text; localizeSubtree(status); };
    let confirmationTimer;
    const picker = form.querySelector('input[type=file]');
    const fileRow = form.querySelector('.feedback-file');
    function displayFile(file) {
      fileRow.hidden = !file;
      fileRow.querySelector('bdi').textContent = file?.name || '';
    }
    fileRow.querySelector('button').onclick = () => { picker.value = ''; displayFile(null); picker.focus(); };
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
    let submission = 0;
    const controls = Array.from(form.querySelectorAll('button,select,textarea,input'));
    function unlock() {
      delete form.dataset.sending;
      controls.forEach(control => control.disabled = false);
    }
    form.onreset = () => {
      ++submission;
      clearTimeout(confirmationTimer);
      unlock();
      status.textContent = '';
      displayFile(null);
      preview.hidden = true;
      preview.replaceChildren();
      picker.setCustomValidity('');
      message.setCustomValidity('');
    };
    message.oninput = refreshPreview;
    for (const button of form.querySelectorAll('[data-mark]')) button.onclick = () => {
      const mark = button.dataset.mark;
      const start = message.selectionStart, end = message.selectionEnd;
      if (message.value.length + 2 * mark.length > message.maxLength) return;
      message.setRangeText(mark + message.value.slice(start,end) + mark, start,end);
      message.focus(); message.setSelectionRange(start + mark.length,end + mark.length);
      refreshPreview();
    };
    picker.onchange = () => { picker.setCustomValidity(''); displayFile(picker.files[0]); };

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
      let file = picker.files[0];
      const account=window._fbUser;
      const request=++submission;
      const current=()=>request===submission && isCurrentAccount(account);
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
          if (type?.startsWith('image/') && file.size > 768000) {
            const image = await createImageBitmap(file);
            try {
              const ratio = Math.min(1,1600/Math.max(image.width,image.height));
              const canvas = document.createElement('canvas');
              canvas.width = Math.max(1,Math.round(image.width*ratio));
              canvas.height = Math.max(1,Math.round(image.height*ratio));
              const ctx = canvas.getContext('2d');
              ctx.fillStyle = 'white'; ctx.fillRect(0,0,canvas.width,canvas.height);
              ctx.drawImage(image,0,0,canvas.width,canvas.height);
              for (const quality of [.82,.62,.4]) {
                const blob = await new Promise(resolve=>canvas.toBlob(resolve,'image/jpeg',quality));
                if (blob && blob.size <= 768000) {
                  type = 'image/jpeg';
                  file = new File([blob],file.name.replace(/\.[^.]+$/,'.jpg'),{type});
                  break;
                }
              }
            } finally { image.close(); }
          }
          if (!current()) return;
          if (!type || file.size > 768000) {
            announce('בחרו קובץ PNG, JPG או PDF עד 750 KiB');
            return;
          }
        }
        if (!current()) return;
        await window.saveFeedback(form.elements.kind.value, body, document.documentElement.lang,file,type);
        if (!current()) return;
        form.reset();
        announce('תודה! ההודעה התקבלה.');
        confirmationTimer = setTimeout(() => { status.textContent = ''; }, 5000);
      } catch {
        if (current()) announce(file ? 'הקובץ לא נשלח. אפשר להסיר אותו ולשלוח רק את ההודעה.' : 'ההודעה לא נשלחה. נסו שוב.');
      } finally {
        if (current()) unlock();
      }
    };
    localizeSubtree(box);
  }
})();
