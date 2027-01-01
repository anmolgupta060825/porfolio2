/* Home page extras: contact form inside the page, and a visible visitor counter. */
document.addEventListener('DOMContentLoaded', () => {
  // Same Google Apps Script endpoint and field names as contactform.html
  const scriptURL = 'https://script.google.com/macros/s/AKfycbzkl5dxyeN9X34p2D-BieSgSuWLik2mRX8TovCgukDCIhWkc7vKLmUyjGye9bn3HkDx/exec';

  const cards = document.querySelector('#contact .social-cards');
  if (cards) {
    const layout = document.createElement('div');
    layout.className = 'rd-contact';
    cards.before(layout);
    const form = document.createElement('form');
    form.className = 'rd-form';
    form.innerHTML = `
      <label>Your name<input name="name" type="text" required></label>
      <label>Email address<input name="email" type="email" required></label>
      <label>Message<textarea name="message" required></textarea></label>
      <button class="btn primary" type="submit">Send Message</button>
      <div class="rd-status" role="status"></div>`;
    layout.append(cards, form);
    const button = form.querySelector('button'), status = form.querySelector('.rd-status');
    form.addEventListener('submit', async e => {
      e.preventDefault();
      button.disabled = true;
      button.textContent = 'Sending...';
      status.textContent = '';
      try {
        await fetch(scriptURL, { method: 'POST', body: new FormData(form) });
        form.reset();
        status.textContent = 'Message sent successfully!';
      } catch {
        status.textContent = 'Could not send. Please try again.';
      }
      button.disabled = false;
      button.textContent = 'Send Message';
    });
  }

  // Page-view counter from hits.sh (free, no account). Hidden if it cannot load.
  const footer = document.querySelector('footer .container');
  if (footer) {
    const views = document.createElement('div');
    views.className = 'rd-views';
    const img = new Image();
    img.alt = 'Number of page views';
    img.onerror = () => views.remove();
    img.src = 'https://hits.sh/anmol-gupta2007.github.io/Personal-Portfolio-PWA.svg?style=for-the-badge&label=views&color=0ea5e9&labelColor=0f172a';
    views.append(img);
    footer.append(views);
  }
});
