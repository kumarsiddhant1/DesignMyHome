// Inject vendor CSS link tags (FontAwesome and Google Fonts)
(function(){
  const head = document.getElementsByTagName('head')[0];

  const fa = document.createElement('link');
  fa.rel = 'stylesheet';
  fa.href = 'https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css';
  fa.crossOrigin = 'anonymous';
  head.appendChild(fa);

  const gf = document.createElement('link');
  gf.rel = 'stylesheet';
  gf.href = 'https://fonts.googleapis.com/css2?family=Playfair+Display:wght@400;600;700&family=Poppins:wght@300;400;500;600&display=swap';
  head.appendChild(gf);
})();
