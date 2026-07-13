/** Initial GrapesJS project JSON + HTML/CSS for CMS templates */

function projectFromComponents(components: unknown[], styles: unknown[] = []) {
  return JSON.stringify({
    assets: [],
    styles,
    pages: [
      {
        frames: [
          {
            component: {
              type: "wrapper",
              components,
            },
          },
        ],
      },
    ],
  });
}

const sharedCss = `
.cms-section { padding: 64px clamp(24px, 8vw, 120px); background: #fcf9f8; }
.cms-section--alt { background: #f6f3f2; }
.cms-title { font-family: "EB Garamond", Georgia, serif; font-size: clamp(2rem, 4vw, 3rem); color: #00181e; margin: 0 0 1rem; }
.cms-text { font-family: Inter, system-ui, sans-serif; font-size: 1.05rem; line-height: 1.7; color: #41484a; max-width: 42rem; }
.cms-btn { display: inline-flex; align-items: center; padding: 12px 32px; background: #cfcb1e; border-radius: 12px; font-family: Inter, system-ui, sans-serif; font-size: 16px; letter-spacing: 0.8px; text-transform: uppercase; color: #001e00; text-decoration: none; border: none; cursor: pointer; }
.cms-hero { min-height: 70vh; display: flex; align-items: center; justify-content: center; background: linear-gradient(135deg, #001e00 0%, #0c863d 100%); color: #fcf9f8; text-align: center; padding: 80px 24px; }
.cms-hero h1 { font-family: "EB Garamond", Georgia, serif; font-size: clamp(2.5rem, 6vw, 4.5rem); margin: 0 0 1rem; }
.cms-hero p { font-family: Inter, system-ui, sans-serif; font-size: 1.15rem; opacity: 0.9; max-width: 36rem; margin: 0 auto 2rem; }
.cms-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(260px, 1fr)); gap: 24px; }
.cms-card { background: #fff; padding: 28px; border-radius: 8px; border: 1px solid rgba(104,93,78,0.2); }
.cms-card h3 { font-family: "EB Garamond", Georgia, serif; color: #00181e; margin: 0 0 0.5rem; }
.cms-footer { background: #001e00; color: #fcf9f8; padding: 48px 24px; text-align: center; font-family: Inter, system-ui, sans-serif; }
.cms-form label { display: block; font-family: Inter, system-ui, sans-serif; font-size: 0.85rem; color: #685d4e; margin-bottom: 6px; }
.cms-form input, .cms-form textarea { width: 100%; padding: 12px 14px; border: 1px solid rgba(104,93,78,0.3); border-radius: 8px; margin-bottom: 16px; font-family: Inter, system-ui, sans-serif; box-sizing: border-box; }
`;

export const TEMPLATES_SEED = [
  {
    name: "Home",
    slug: "home",
    description: "Página inicial com hero, destaques e rodapé",
    grapesjsJson: projectFromComponents([
      {
        tagName: "section",
        classes: ["cms-hero"],
        components: [
          { tagName: "h1", type: "text", content: "Instituto IDAP" },
          {
            tagName: "p",
            type: "text",
            content: "Tradição, conhecimento e excelência a serviço da sociedade.",
          },
          {
            tagName: "a",
            classes: ["cms-btn"],
            attributes: { href: "#contato" },
            content: "Fale conosco",
          },
        ],
      },
      {
        tagName: "section",
        classes: ["cms-section"],
        components: [
          { tagName: "h2", classes: ["cms-title"], type: "text", content: "O Instituto" },
          {
            tagName: "p",
            classes: ["cms-text"],
            type: "text",
            content:
              "O IDAP promove formação, pesquisa e difusão do conhecimento com compromisso institucional.",
          },
        ],
      },
      {
        tagName: "section",
        classes: ["cms-section", "cms-section--alt"],
        components: [
          { tagName: "h2", classes: ["cms-title"], type: "text", content: "Destaques" },
          {
            tagName: "div",
            classes: ["cms-grid"],
            components: [
              {
                tagName: "article",
                classes: ["cms-card"],
                components: [
                  { tagName: "h3", type: "text", content: "Formação" },
                  { tagName: "p", classes: ["cms-text"], type: "text", content: "Cursos e programas de excelência." },
                ],
              },
              {
                tagName: "article",
                classes: ["cms-card"],
                components: [
                  { tagName: "h3", type: "text", content: "Publicações" },
                  { tagName: "p", classes: ["cms-text"], type: "text", content: "Biblioteca editorial e estudos." },
                ],
              },
              {
                tagName: "article",
                classes: ["cms-card"],
                components: [
                  { tagName: "h3", type: "text", content: "Eventos" },
                  { tagName: "p", classes: ["cms-text"], type: "text", content: "Encontros e debates abertos." },
                ],
              },
            ],
          },
        ],
      },
      {
        tagName: "footer",
        classes: ["cms-footer"],
        components: [{ type: "text", content: "© IDAP — Todos os direitos reservados." }],
      },
    ]),
    html: `<section class="cms-hero"><h1>Instituto IDAP</h1><p>Tradição, conhecimento e excelência a serviço da sociedade.</p><a class="cms-btn" href="#contato">Fale conosco</a></section>`,
    css: sharedCss,
  },
  {
    name: "Landing Page",
    slug: "landing",
    description: "Landing enxuta com CTA",
    grapesjsJson: projectFromComponents([
      {
        tagName: "section",
        classes: ["cms-hero"],
        components: [
          { tagName: "h1", type: "text", content: "Sua campanha começa aqui" },
          { tagName: "p", type: "text", content: "Texto de apoio curto para conversão." },
          { tagName: "a", classes: ["cms-btn"], attributes: { href: "#form" }, content: "Inscreva-se" },
        ],
      },
      {
        tagName: "section",
        classes: ["cms-section"],
        attributes: { id: "form" },
        components: [
          { tagName: "h2", classes: ["cms-title"], type: "text", content: "Cadastro" },
          {
            tagName: "form",
            classes: ["cms-form"],
            components: [
              { tagName: "label", type: "text", content: "Nome" },
              { tagName: "input", attributes: { type: "text", name: "name", placeholder: "Seu nome" } },
              { tagName: "label", type: "text", content: "E-mail" },
              { tagName: "input", attributes: { type: "email", name: "email", placeholder: "voce@email.com" } },
              { tagName: "button", classes: ["cms-btn"], type: "text", content: "Enviar" },
            ],
          },
        ],
      },
    ]),
    html: `<section class="cms-hero"><h1>Sua campanha começa aqui</h1></section>`,
    css: sharedCss,
  },
  {
    name: "Institucional",
    slug: "institucional",
    description: "Página institucional com seções de texto",
    grapesjsJson: projectFromComponents([
      {
        tagName: "section",
        classes: ["cms-section"],
        components: [
          { tagName: "h1", classes: ["cms-title"], type: "text", content: "Institucional" },
          {
            tagName: "p",
            classes: ["cms-text"],
            type: "text",
            content: "Conheça a missão, visão e valores do instituto.",
          },
        ],
      },
      {
        tagName: "section",
        classes: ["cms-section", "cms-section--alt"],
        components: [
          { tagName: "h2", classes: ["cms-title"], type: "text", content: "Missão" },
          { tagName: "p", classes: ["cms-text"], type: "text", content: "Descreva a missão institucional." },
        ],
      },
    ]),
    html: `<section class="cms-section"><h1 class="cms-title">Institucional</h1></section>`,
    css: sharedCss,
  },
  {
    name: "Sobre",
    slug: "sobre",
    description: "Sobre o instituto e a equipe",
    grapesjsJson: projectFromComponents([
      {
        tagName: "section",
        classes: ["cms-section"],
        components: [
          { tagName: "h1", classes: ["cms-title"], type: "text", content: "Sobre nós" },
          { tagName: "p", classes: ["cms-text"], type: "text", content: "História e propósito do IDAP." },
        ],
      },
      {
        tagName: "section",
        classes: ["cms-section", "cms-section--alt"],
        components: [
          { tagName: "h2", classes: ["cms-title"], type: "text", content: "Equipe" },
          {
            tagName: "div",
            classes: ["cms-grid"],
            components: [
              {
                tagName: "article",
                classes: ["cms-card"],
                components: [
                  { tagName: "h3", type: "text", content: "Nome" },
                  { tagName: "p", classes: ["cms-text"], type: "text", content: "Cargo / breve bio" },
                ],
              },
            ],
          },
        ],
      },
    ]),
    html: `<section class="cms-section"><h1 class="cms-title">Sobre nós</h1></section>`,
    css: sharedCss,
  },
  {
    name: "Contato",
    slug: "contato",
    description: "Página de contato com formulário",
    grapesjsJson: projectFromComponents([
      {
        tagName: "section",
        classes: ["cms-section"],
        components: [
          { tagName: "h1", classes: ["cms-title"], type: "text", content: "Contato" },
          { tagName: "p", classes: ["cms-text"], type: "text", content: "Entre em contato com o IDAP." },
          {
            tagName: "form",
            classes: ["cms-form"],
            components: [
              { tagName: "label", type: "text", content: "Nome" },
              { tagName: "input", attributes: { type: "text", name: "name" } },
              { tagName: "label", type: "text", content: "E-mail" },
              { tagName: "input", attributes: { type: "email", name: "email" } },
              { tagName: "label", type: "text", content: "Mensagem" },
              { tagName: "textarea", attributes: { name: "message", rows: "5" } },
              { tagName: "button", classes: ["cms-btn"], type: "text", content: "Enviar mensagem" },
            ],
          },
        ],
      },
      {
        tagName: "footer",
        classes: ["cms-footer"],
        components: [{ type: "text", content: "IDAP · contato@idap.local" }],
      },
    ]),
    html: `<section class="cms-section"><h1 class="cms-title">Contato</h1></section>`,
    css: sharedCss,
  },
];
