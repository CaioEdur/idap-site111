import type { Editor } from "grapesjs";

const BLOCK_CSS = `
.cms-section{padding:64px clamp(24px,8vw,120px);background:#fcf9f8}
.cms-section--alt{background:#f6f3f2}
.cms-title{font-family:"EB Garamond",Georgia,serif;font-size:clamp(2rem,4vw,3rem);color:#00181e;margin:0 0 1rem}
.cms-label{font-family:Inter,system-ui,sans-serif;font-size:12px;letter-spacing:1.4px;text-transform:uppercase;color:#685d4e;margin:0 0 8px}
.cms-text{font-family:Inter,system-ui,sans-serif;font-size:1.05rem;line-height:1.7;color:#41484a;max-width:42rem}
.cms-btn{display:inline-flex;align-items:center;padding:12px 32px;background:#cfcb1e;border-radius:12px;font-family:Inter,system-ui,sans-serif;font-size:16px;letter-spacing:.8px;text-transform:uppercase;color:#001e00;text-decoration:none;border:none;cursor:pointer}
.cms-hero{min-height:70vh;display:flex;flex-direction:column;align-items:center;justify-content:center;background:linear-gradient(135deg,#001e00 0%,#0c863d 100%);color:#fcf9f8;text-align:center;padding:80px 24px}
.cms-hero h1{font-family:"EB Garamond",Georgia,serif;font-size:clamp(2.5rem,6vw,4.5rem);margin:0 0 1rem;color:#fcf9f8}
.cms-hero p{font-family:Inter,system-ui,sans-serif;font-size:1.15rem;opacity:.9;max-width:36rem;margin:0 auto 2rem}
.cms-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:24px}
.cms-card{background:#fff;padding:28px;border-radius:8px;border:1px solid rgba(104,93,78,.2)}
.cms-card h3{font-family:"EB Garamond",Georgia,serif;color:#00181e;margin:0 0 .5rem}
.cms-gallery{display:grid;grid-template-columns:repeat(3,1fr);gap:12px}
.cms-gallery img{width:100%;height:180px;object-fit:cover;background:#d9d9d9}
.cms-faq details{border-bottom:1px solid rgba(104,93,78,.2);padding:16px 0;font-family:Inter,system-ui,sans-serif}
.cms-faq summary{font-weight:600;color:#00181e;cursor:pointer}
.cms-testimonial{background:#fff;padding:32px;border-left:4px solid #0c863d;font-family:Inter,system-ui,sans-serif;color:#41484a}
.cms-testimonial cite{display:block;margin-top:12px;font-style:normal;font-weight:600;color:#00181e}
.cms-team{text-align:center}
.cms-team__photo{width:120px;height:120px;border-radius:50%;background:#d9d9d9;margin:0 auto 12px;object-fit:cover}
.cms-form label{display:block;font-family:Inter,system-ui,sans-serif;font-size:.85rem;color:#685d4e;margin-bottom:6px}
.cms-form input,.cms-form textarea{width:100%;padding:12px 14px;border:1px solid rgba(104,93,78,.3);border-radius:8px;margin-bottom:16px;font-family:Inter,system-ui,sans-serif;box-sizing:border-box}
.cms-contact{display:grid;grid-template-columns:1fr 1fr;gap:40px}
.cms-footer{background:#001e00;color:#fcf9f8;padding:48px 24px;text-align:center;font-family:Inter,system-ui,sans-serif}
@media (max-width:768px){.cms-contact{grid-template-columns:1fr}.cms-gallery{grid-template-columns:1fr 1fr}}
`;

export function registerIdapBlocks(editor: Editor) {
  const bm = editor.BlockManager;
  const category = "IDAP";

  try {
    editor.Css.addRules(BLOCK_CSS);
  } catch {
    editor.on("load", () => {
      const doc = editor.Canvas.getDocument();
      if (!doc) return;
      const style = doc.createElement("style");
      style.setAttribute("data-idap-blocks", "true");
      style.textContent = BLOCK_CSS;
      doc.head.appendChild(style);
    });
  }

  bm.add("idap-hero", {
    label: "Hero Banner",
    category,
    content: `<section class="cms-hero">
      <p class="cms-label" style="color:#cfcb1e">Instituto</p>
      <h1>Instituto IDAP</h1>
      <p>Tradição, conhecimento e excelência a serviço da sociedade.</p>
      <a class="cms-btn" href="#contato">Saiba mais</a>
    </section>`,
  });

  bm.add("idap-text", {
    label: "Seção de Texto",
    category,
    content: `<section class="cms-section">
      <p class="cms-label">Institucional</p>
      <h2 class="cms-title">Título da seção</h2>
      <p class="cms-text">Escreva aqui o conteúdo textual da página, alinhado à identidade do IDAP.</p>
    </section>`,
  });

  bm.add("idap-button", {
    label: "Botão",
    category,
    content: `<a class="cms-btn" href="#">Call to action</a>`,
  });

  bm.add("idap-cards", {
    label: "Cards",
    category,
    content: `<section class="cms-section cms-section--alt">
      <h2 class="cms-title">Destaques</h2>
      <div class="cms-grid">
        <article class="cms-card"><h3>Card 1</h3><p class="cms-text">Descrição breve do destaque.</p></article>
        <article class="cms-card"><h3>Card 2</h3><p class="cms-text">Descrição breve do destaque.</p></article>
        <article class="cms-card"><h3>Card 3</h3><p class="cms-text">Descrição breve do destaque.</p></article>
      </div>
    </section>`,
  });

  bm.add("idap-grid", {
    label: "Grid",
    category,
    content: `<section class="cms-section"><div class="cms-grid">
      <div class="cms-card"><p class="cms-text">Coluna 1</p></div>
      <div class="cms-card"><p class="cms-text">Coluna 2</p></div>
      <div class="cms-card"><p class="cms-text">Coluna 3</p></div>
      <div class="cms-card"><p class="cms-text">Coluna 4</p></div>
    </div></section>`,
  });

  bm.add("idap-gallery", {
    label: "Galeria",
    category,
    content: `<section class="cms-section">
      <h2 class="cms-title">Galeria</h2>
      <div class="cms-gallery">
        <img src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='400' height='300'%3E%3Crect fill='%23d9d9d9' width='400' height='300'/%3E%3C/svg%3E" alt="Foto 1"/>
        <img src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='400' height='300'%3E%3Crect fill='%23d9d9d9' width='400' height='300'/%3E%3C/svg%3E" alt="Foto 2"/>
        <img src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='400' height='300'%3E%3Crect fill='%23d9d9d9' width='400' height='300'/%3E%3C/svg%3E" alt="Foto 3"/>
      </div>
    </section>`,
  });

  bm.add("idap-faq", {
    label: "FAQ",
    category,
    content: `<section class="cms-section cms-section--alt">
      <h2 class="cms-title">Perguntas frequentes</h2>
      <div class="cms-faq">
        <details open><summary>Como funciona o instituto?</summary><p class="cms-text">Resposta exemplo sobre o IDAP.</p></details>
        <details><summary>Como participar dos eventos?</summary><p class="cms-text">Resposta exemplo sobre inscrição.</p></details>
        <details><summary>Onde encontrar publicações?</summary><p class="cms-text">Acesse a biblioteca editorial.</p></details>
      </div>
    </section>`,
  });

  bm.add("idap-testimonials", {
    label: "Depoimentos",
    category,
    content: `<section class="cms-section">
      <h2 class="cms-title">Depoimentos</h2>
      <div class="cms-grid">
        <blockquote class="cms-testimonial">“Uma experiência formativa marcante.”<cite>— Nome, Cargo</cite></blockquote>
        <blockquote class="cms-testimonial">“Excelência e compromisso institucional.”<cite>— Nome, Organização</cite></blockquote>
      </div>
    </section>`,
  });

  bm.add("idap-team", {
    label: "Equipe",
    category,
    content: `<section class="cms-section cms-section--alt">
      <h2 class="cms-title">Equipe</h2>
      <div class="cms-grid">
        <article class="cms-card cms-team">
          <div class="cms-team__photo"></div>
          <h3>Nome Completo</h3>
          <p class="cms-text">Cargo / área</p>
        </article>
        <article class="cms-card cms-team">
          <div class="cms-team__photo"></div>
          <h3>Nome Completo</h3>
          <p class="cms-text">Cargo / área</p>
        </article>
        <article class="cms-card cms-team">
          <div class="cms-team__photo"></div>
          <h3>Nome Completo</h3>
          <p class="cms-text">Cargo / área</p>
        </article>
      </div>
    </section>`,
  });

  bm.add("idap-form", {
    label: "Formulário",
    category,
    content: `<section class="cms-section">
      <h2 class="cms-title">Formulário</h2>
      <form class="cms-form" style="max-width:480px">
        <label>Nome</label>
        <input type="text" name="name" placeholder="Seu nome"/>
        <label>E-mail</label>
        <input type="email" name="email" placeholder="voce@email.com"/>
        <label>Mensagem</label>
        <textarea name="message" rows="4"></textarea>
        <button type="button" class="cms-btn">Enviar</button>
      </form>
    </section>`,
  });

  bm.add("idap-contact", {
    label: "Contato",
    category,
    content: `<section class="cms-section" id="contato">
      <h2 class="cms-title">Contato</h2>
      <div class="cms-contact">
        <div>
          <p class="cms-text"><strong>Endereço</strong><br/>Atualize o endereço institucional.</p>
          <p class="cms-text"><strong>Telefone</strong><br/>(00) 0000-0000</p>
          <p class="cms-text"><strong>E-mail</strong><br/>contato@idap.local</p>
        </div>
        <form class="cms-form">
          <label>Nome</label>
          <input type="text" name="name"/>
          <label>E-mail</label>
          <input type="email" name="email"/>
          <label>Mensagem</label>
          <textarea name="message" rows="4"></textarea>
          <button type="button" class="cms-btn">Enviar mensagem</button>
        </form>
      </div>
    </section>`,
  });

  bm.add("idap-footer", {
    label: "Rodapé",
    category,
    content: `<footer class="cms-footer">
      <p>© IDAP — Instituto. Todos os direitos reservados.</p>
      <p style="opacity:.75;margin-top:8px">contato@idap.local</p>
    </footer>`,
  });
}
