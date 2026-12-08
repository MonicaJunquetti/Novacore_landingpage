// Dados de exemplo do gráfico de temperatura por período
const dadosGrafico = {
  hora:   [42, 44, 43, 47, 52, 50, 55, 58, 56, 60],
  dia:    [38, 41, 46, 52, 49, 44, 42, 45, 53, 60, 57, 50],
  semana: [40, 43, 41, 48, 55, 52, 47]
};

const svg = document.getElementById('chart');
const botoesPeriodo = document.querySelectorAll('.seg button');
const W = 400, H = 120;

function desenharGrafico(valores) {
  const min = Math.min(...valores) - 4;
  const max = Math.max(...valores) + 4;
  const passo = W / (valores.length - 1);
  const pontos = valores.map((v, i) => [i * passo, H - ((v - min) / (max - min)) * H]);

  // Curva suave (Catmull-Rom convertida para Bézier)
  let d = `M${pontos[0][0]},${pontos[0][1]}`;
  for (let i = 0; i < pontos.length - 1; i++) {
    const p0 = pontos[i - 1] || pontos[i];
    const p1 = pontos[i];
    const p2 = pontos[i + 1];
    const p3 = pontos[i + 2] || p2;
    const c1x = p1[0] + (p2[0] - p0[0]) / 6, c1y = p1[1] + (p2[1] - p0[1]) / 6;
    const c2x = p2[0] - (p3[0] - p1[0]) / 6, c2y = p2[1] - (p3[1] - p1[1]) / 6;
    d += ` C${c1x},${c1y} ${c2x},${c2y} ${p2[0]},${p2[1]}`;
  }

  svg.innerHTML = `
    <defs>
      <linearGradient id="grad" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#7c5cdb" stop-opacity=".75"/>
        <stop offset="1" stop-color="#4a14f0" stop-opacity=".15"/>
      </linearGradient>
    </defs>
    <path d="${d} L${W},${H} L0,${H} Z" fill="url(#grad)"/>
    <path d="${d}" fill="none" stroke="#9a86e6" stroke-width="2" vector-effect="non-scaling-stroke"/>`;
}

botoesPeriodo.forEach(btn => {
  btn.addEventListener('click', () => {
    botoesPeriodo.forEach(b => {
      b.classList.remove('active');
      b.setAttribute('aria-selected', 'false');
    });
    btn.classList.add('active');
    btn.setAttribute('aria-selected', 'true');
    desenharGrafico(dadosGrafico[btn.dataset.range]);
  });
});
desenharGrafico(dadosGrafico.dia);

// Menu mobile
const header = document.querySelector('.header');
const menuBtn = document.querySelector('.menu-btn');
const nav = document.getElementById('nav');

menuBtn.addEventListener('click', () => {
  const aberto = nav.classList.toggle('open');
  menuBtn.setAttribute('aria-expanded', aberto);
});
nav.querySelectorAll('a').forEach(a => a.addEventListener('click', () => {
  nav.classList.remove('open');
  menuBtn.setAttribute('aria-expanded', 'false');
}));

// Fundo do header ao rolar
const aoRolar = () => header.classList.toggle('scrolled', window.scrollY > 20);
window.addEventListener('scroll', aoRolar, { passive: true });
aoRolar();

// Link ativo no menu conforme a seção visível
const links = [...nav.querySelectorAll('a:not(.btn-pill)')];
const secoes = links.map(l => document.querySelector(l.getAttribute('href'))).filter(Boolean);
const observador = new IntersectionObserver(entradas => {
  entradas.forEach(e => {
    if (e.isIntersecting) {
      links.forEach(l => l.classList.toggle('active', l.getAttribute('href') === '#' + e.target.id));
    }
  });
}, { rootMargin: '-45% 0px -50% 0px' });
secoes.forEach(s => observador.observe(s));
