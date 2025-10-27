
(function(){
  const root = document.documentElement;
  const prefersDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
  const savedTheme = localStorage.getItem('sabores:theme');
  if(savedTheme === 'dark' || (!savedTheme && prefersDark)){ root.classList.add('dark'); }

 
  const themeToggle = document.getElementById('themeToggle');
  if(themeToggle){
    themeToggle.addEventListener('click', () => {
      const isDark = root.classList.toggle('dark');
      themeToggle.setAttribute('aria-pressed', String(isDark));
      localStorage.setItem('sabores:theme', isDark ? 'dark' : 'light');
    });
  }

  
  const navToggle = document.querySelector('.nav-toggle');
  const siteNav = document.getElementById('menu');
  if(navToggle && siteNav){
    navToggle.addEventListener('click', () => {
      const expanded = navToggle.getAttribute('aria-expanded') === 'true';
      navToggle.setAttribute('aria-expanded', String(!expanded));
      siteNav.classList.toggle('open');
    });
    siteNav.querySelectorAll('a').forEach(a => a.addEventListener('click', () => {
      navToggle.setAttribute('aria-expanded','false');
      siteNav.classList.remove('open');
    }));
  }

 
  const sections = Array.from(document.querySelectorAll('main section[id]'));
  const navLinks = Array.from(document.querySelectorAll('.site-nav a'));
  function setActive(){
    const fromTop = window.scrollY + 80;
    let currentId = sections[0]?.id;
    sections.forEach(sec => {
      if(sec.offsetTop <= fromTop){ currentId = sec.id; }
    });
    navLinks.forEach(link => {
      link.classList.toggle('is-active', link.getAttribute('href') === `#${currentId}`);
    });
  }
  window.addEventListener('scroll', setActive); setActive();

 
  const carousel = document.querySelector('.carousel');
  if(carousel){
    const track = carousel.querySelector('.carousel__track');
    const slides = Array.from(carousel.querySelectorAll('.carousel__slide'));
    const prevBtn = carousel.querySelector('.prev');
    const nextBtn = carousel.querySelector('.next');
    const dotsWrap = carousel.querySelector('.carousel__dots');
    let index = 0, timer = null;
    slides.forEach((_, i) => {
      const b = document.createElement('button');
      if(i===0) b.classList.add('is-active');
      dotsWrap.appendChild(b);
      b.addEventListener('click', () => go(i));
    });

    function go(i){
      index = (i + slides.length) % slides.length;
      track.style.transform = `translateX(-${index * 100}%)`;
      dotsWrap.querySelectorAll('button').forEach((d,di)=>d.classList.toggle('is-active', di===index));
    }
    const next = () => go(index+1);
    const prev = () => go(index-1);
    nextBtn.addEventListener('click', next);
    prevBtn.addEventListener('click', prev);

    const interval = Number(carousel.dataset.interval || 4500);
    if(carousel.dataset.autoplay === 'true'){
      timer = setInterval(next, interval);
      carousel.addEventListener('mouseenter', () => clearInterval(timer));
      carousel.addEventListener('mouseleave', () => timer = setInterval(next, interval));
    }
  }

  
  const chips = Array.from(document.querySelectorAll('.chip'));
  const cards = Array.from(document.querySelectorAll('.card-grid .card'));
  function filtrar(tag){
    cards.forEach(card => {
      const tags = card.getAttribute('data-tags') || '';
      const mostra = tag === 'todas' || tags.includes(tag);
      card.style.display = mostra ? '' : 'none';
    });
  }
  chips.forEach(ch => ch.addEventListener('click', e => {
    chips.forEach(c=>c.classList.remove('is-active'));
    ch.classList.add('is-active');
    ch.setAttribute('aria-selected', 'true');
    filtrar(ch.dataset.filter);
  }));

 
  const galeria = document.getElementById('galeriaGrid');
  const lightbox = document.getElementById('lightbox');
  if(galeria && lightbox){
    const imgEl = lightbox.querySelector('.lightbox__img');
    const closeBtn = lightbox.querySelector('.lightbox__close');
    galeria.addEventListener('click', e => {
      const a = e.target.closest('a');
      if(!a) return;
      e.preventDefault();
      lightbox.classList.add('is-open');
      lightbox.setAttribute('aria-hidden','false');
      imgEl.src = a.href;
      imgEl.alt = a.querySelector('img').alt || 'Imagem ampliada';
    });
    function fechar(){
      lightbox.classList.remove('is-open');
      lightbox.setAttribute('aria-hidden','true');
      imgEl.src = '';
    }
    lightbox.addEventListener('click', (e)=> { if(e.target === lightbox) fechar() });
    closeBtn.addEventListener('click', fechar);
    document.addEventListener('keydown', (e)=> { if(e.key === 'Escape') fechar() });
  }

  
  const receitas = {
    "bolo-cenoura": {
      titulo: "Bolo de Cenoura com Chocolate",
      passos: [
        "Bata no liquidificador cenoura, ovos e óleo.",
        "Misture açúcar e farinha peneirada; junte o líquido.",
        "Adicione fermento e asse a 180ºC por ~40 min.",
        "Cobertura: chocolate, manteiga e leite ao fogo até engrossar."
      ]
    },
    "macarrao-branco": {
      titulo: "Macarrão ao Molho Branco",
      passos: [
        "Cozinhe o penne al dente.",
        "Refogue manteiga e alho; junte creme de leite e queijo.",
        "Tempere com sal, pimenta e noz-moscada.",
        "Misture o molho ao macarrão e sirva."
      ]
    },
    "toast-abacate": {
      titulo: "Toast de Abacate",
      passos: [
        "Toste o pão.",
        "Amasse abacate com limão e sal.",
        "Espalhe no pão e finalize com pimenta e sementes."
      ]
    },
    "brownie": {
      titulo: "Brownie Clássico",
      passos: [
        "Derreta chocolate e manteiga.",
        "Misture açúcar e ovos; incorpore o chocolate.",
        "Adicione farinha e asse a 180ºC por 25-30 min."
      ]
    }
  };

  function abrirReceita(id){
    const data = receitas[id];
    if(!data) return;
    const html = `
      <div class="modal" role="dialog" aria-label="Receita: ${data.titulo}" aria-modal="true">
        <div class="modal__card">
          <button class="modal__close" aria-label="Fechar">×</button>
          <h3>${data.titulo}</h3>
          <ol>${data.passos.map(p=>`<li>${p}</li>`).join("")}</ol>
        </div>
      </div>`;
    document.body.insertAdjacentHTML('beforeend', html);
    const modal = document.querySelector('.modal');
    modal.addEventListener('click', (e)=> { if(e.target === modal) fechar(); });
    modal.querySelector('.modal__close').addEventListener('click', fechar);
    document.addEventListener('keydown', escClose);
    function escClose(e){ if(e.key==='Escape') fechar(); }
    function fechar(){
      modal.remove();
      document.removeEventListener('keydown', escClose);
    }
  }

  document.querySelectorAll('.open-recipe').forEach(btn => {
    btn.addEventListener('click', () => abrirReceita(btn.dataset.recipe));
  });

  
  const formNews = document.getElementById('formNewsletter');
  if(formNews){
    formNews.addEventListener('submit', (e) => {
      e.preventDefault();
      const nome = formNews.nome;
      const email = formNews.email;
      let ok = true;

      function setErr(field, msg){
        const small = field.parentElement.querySelector('.error');
        small.textContent = msg || '';
      }

      if(!nome.value.trim() || nome.value.trim().length < 2){
        setErr(nome, 'Digite seu nome completo.');
        ok = false;
      } else setErr(nome,'');

      const emailVal = email.value.trim();
      const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if(!re.test(emailVal)){
        setErr(email, 'Digite um e-mail válido.');
        ok = false;
      } else setErr(email,'');

      const msg = document.getElementById('formMsg');
      if(ok){
        const inscritos = JSON.parse(localStorage.getItem('sabores:inscritos')||'[]');
        inscritos.push({nome:nome.value.trim(), email:emailVal, dt:Date.now()});
        localStorage.setItem('sabores:inscritos', JSON.stringify(inscritos));
        msg.textContent = 'Inscrição realizada com sucesso! :)';
        formNews.reset();
      }else{
        msg.textContent = 'Verifique os campos destacados.';
      }
    });
  }


  const formC = document.getElementById('formComentario');
  const ulC = document.getElementById('listaComentarios');
  const STORAGE_KEY = 'sabores:comentarios';
  function renderComentarios(){
    const arr = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
    ulC.innerHTML = arr.map(c => `<li><strong>${c.nome}</strong><span>${c.msg}</span></li>`).join('');
  }
  if(formC && ulC){
    renderComentarios();
    formC.addEventListener('submit', (e) => {
      e.preventDefault();
      const nome = formC.nome;
      const msg = formC.mensagem;
      let ok = true;

      if(!nome.value.trim() || nome.value.trim().length < 2){
        nome.parentElement.querySelector('.error').textContent = 'Digite seu nome.'; ok = false;
      }else nome.parentElement.querySelector('.error').textContent = '';

      if(!msg.value.trim() || msg.value.trim().length < 5){
        msg.parentElement.querySelector('.error').textContent = 'Escreva uma mensagem maior.'; ok = false;
      }else msg.parentElement.querySelector('.error').textContent = '';

      if(!ok) return;

      const arr = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
      arr.unshift({nome: nome.value.trim(), msg: msg.value.trim(), dt: Date.now()});
      localStorage.setItem(STORAGE_KEY, JSON.stringify(arr));
      formC.reset();
      renderComentarios();
    });
  }


  const back = document.getElementById('backToTop');
  function onScroll(){
    back.classList.toggle('is-visible', window.scrollY > 600);
  }
  window.addEventListener('scroll', onScroll); onScroll();
  back.addEventListener('click', () => window.scrollTo({top:0, behavior:'smooth'}));

})();