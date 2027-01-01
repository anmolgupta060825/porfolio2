/* Home page extras: visible visitor counter. */
document.addEventListener('DOMContentLoaded', () => {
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
